/**
 * 从 poe2scout 开放 API 抓取 PoE2 全部联赛的通货汇率，写入 public/data。
 *
 * - 无需任何鉴权 Token
 * - 每天由 GitHub Action 定时运行（北京时间凌晨 00:05 与早上 08:05 各一次）
 * - 价格基准：崇高石（Exalted Orb）；神圣石折算价 = price / divinePrice
 *
 * API 文档：https://api.poe2scout.com/swagger
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://api.poe2scout.com';
const REALM = 'poe2';
const CATEGORY = 'currency';
const PER_PAGE = 100;
const REQUEST_GAP_MS = 300;

const OUT_DIR = path.resolve(import.meta.dirname, '../public/data');
const RATES_DIR = path.join(OUT_DIR, 'rates');
const UA = 'poe2-assistant-neo (https://github.com/qianfeiqianlan/poe2-assistant-neo)';

interface ApiLeague {
  Value: string;
  ShortName: string;
  IsCurrent: boolean;
  DivinePrice: number;
  BaseCurrencyText?: string;
}

interface ApiPriceLog {
  Price: number;
  Time: string;
  Quantity: number;
}

interface ApiCurrency {
  ApiId: string;
  Text: string;
  IconUrl: string;
  CurrentPrice: number;
  CurrentQuantity: number;
  PriceLogs?: ApiPriceLog[];
}

interface ApiPage {
  CurrentPage: number;
  Pages: number;
  Total: number;
  Items: ApiCurrency[];
}

interface RatePoint {
  date: string;
  price: number;
  quantity: number;
}

interface CurrencyRate {
  apiId: string;
  name: string;
  icon: string;
  price: number;
  quantity: number;
  history: RatePoint[];
}

interface LeagueRates {
  league: string;
  short: string;
  isCurrent: boolean;
  fetchedAt: string;
  baseCurrency: 'exalted';
  divinePrice: number;
  currencies: CurrencyRate[];
}

interface DataMeta {
  generatedAt: string;
  source: string;
  defaultLeague: string;
  leagues: Array<{
    name: string;
    short: string;
    isCurrent: boolean;
    divinePrice: number;
    baseCurrencyText: string;
  }>;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson<T>(pathname: string): Promise<T> {
  const res = await fetch(API_BASE + pathname, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`${pathname} -> HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function fetchLeagueCurrencies(league: string): Promise<ApiCurrency[]> {
  const items: ApiCurrency[] = [];
  let page = 1;
  for (;;) {
    const query = new URLSearchParams({
      category: CATEGORY,
      perPage: String(PER_PAGE),
      page: String(page),
    });
    const data = await getJson<ApiPage>(
      `/${REALM}/Leagues/${encodeURIComponent(league)}/Currencies/ByCategory?${query}`,
    );
    items.push(...data.Items);
    if (page >= data.Pages) break;
    page += 1;
    await sleep(REQUEST_GAP_MS);
  }
  return items;
}

function toCurrencyRate(raw: ApiCurrency): CurrencyRate {
  const history = (raw.PriceLogs ?? [])
    .filter((log): log is ApiPriceLog => Boolean(log) && typeof log.Price === 'number' && typeof log.Time === 'string')
    .slice()
    .sort((a, b) => a.Time.localeCompare(b.Time))
    .map((log) => ({
      date: log.Time.slice(0, 10),
      price: log.Price,
      quantity: log.Quantity,
    }));
  return {
    apiId: raw.ApiId,
    name: raw.Text,
    icon: raw.IconUrl,
    price: raw.CurrentPrice,
    quantity: raw.CurrentQuantity,
    history,
  };
}

async function main(): Promise<void> {
  const generatedAt = new Date().toISOString();
  console.log(`[fetch-rates] 开始抓取 ${generatedAt}`);

  const leagues = await getJson<ApiLeague[]>(`/${REALM}/Leagues`);
  console.log(`[fetch-rates] 共 ${leagues.length} 个联赛：${leagues.map((l) => l.ShortName).join(', ')}`);

  await mkdir(RATES_DIR, { recursive: true });

  for (const league of leagues) {
    const raws = await fetchLeagueCurrencies(league.Value);
    const currencies = raws.map(toCurrencyRate).sort((a, b) => b.price - a.price);

    const payload: LeagueRates = {
      league: league.Value,
      short: league.ShortName,
      isCurrent: league.IsCurrent,
      fetchedAt: generatedAt,
      baseCurrency: 'exalted',
      divinePrice: league.DivinePrice,
      currencies,
    };

    const file = path.join(RATES_DIR, `${league.ShortName}.json`);
    await writeFile(file, JSON.stringify(payload));
    console.log(
      `[fetch-rates] ${league.ShortName}: ${currencies.length} 种通货 -> ${path.basename(file)}`,
    );
    await sleep(REQUEST_GAP_MS);
  }

  const meta: DataMeta = {
    generatedAt,
    source: 'https://poe2scout.com',
    defaultLeague:
      leagues.find((l) => l.IsCurrent)?.ShortName ?? leagues[leagues.length - 1]?.ShortName ?? 'standard',
    leagues: leagues.map((l) => ({
      name: l.Value,
      short: l.ShortName,
      isCurrent: l.IsCurrent,
      divinePrice: l.DivinePrice,
      baseCurrencyText: l.BaseCurrencyText ?? 'Exalted Orb',
    })),
  };
  await writeFile(path.join(OUT_DIR, 'meta.json'), JSON.stringify(meta));
  console.log(`[fetch-rates] meta.json 写入完成，默认联赛：${meta.defaultLeague}`);
}

main().catch((err) => {
  console.error('[fetch-rates] 失败：', err);
  process.exit(1);
});
