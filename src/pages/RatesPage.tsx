import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CurrencyTable, {
  type RefCurrency,
  type SortDir,
  type SortKey,
  type TableRow,
} from '../components/CurrencyTable';
import { zhName } from '../lib/currency-zh';
import { loadLeagueRates, loadMeta } from '../lib/data';
import { dayChangePct, fmtBeijing, fmtPrice } from '../lib/format';
import type { DataMeta, LeagueInfo, LeagueRates } from '../lib/types';

const PERMANENT_SHORTS = new Set(['standard', 'hardcore']);

interface LeagueGroup {
  label: string;
  list: LeagueInfo[];
}

function groupLeagues(meta: DataMeta): LeagueGroup[] {
  const groups: LeagueGroup[] = [
    { label: '当前赛季', list: [] },
    { label: '永久地区', list: [] },
    { label: '历史赛季', list: [] },
  ];
  for (const league of meta.leagues) {
    if (league.isCurrent) groups[0].list.push(league);
    else if (PERMANENT_SHORTS.has(league.short)) groups[1].list.push(league);
    else groups[2].list.push(league);
  }
  return groups.filter((g) => g.list.length > 0);
}

export default function RatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const leagueShort = searchParams.get('league') ?? '';

  const [meta, setMeta] = useState<DataMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [rates, setRates] = useState<LeagueRates | null>(null);
  const [ratesError, setRatesError] = useState<string | null>(null);
  const [loadingRates, setLoadingRates] = useState(false);
  const [refCurrency, setRefCurrency] = useState<RefCurrency>('exalted');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('price');
  const [sortDir, setSortDir] = useState<SortDir>(-1);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    setMetaError(null);
    loadMeta()
      .then((m) => {
        setMeta(m);
        if (!searchParams.get('league')) {
          setSearchParams({ league: m.defaultLeague }, { replace: true });
        }
      })
      .catch((e: unknown) => setMetaError(e instanceof Error ? e.message : String(e)));
    // searchParams 仅在首挂载时读取一次，避免循环刷新
  }, [reloadTick]);

  useEffect(() => {
    if (!leagueShort) return;
    let cancelled = false;
    setLoadingRates(true);
    setRatesError(null);
    loadLeagueRates(leagueShort)
      .then((r) => {
        if (!cancelled) setRates(r);
      })
      .catch((e: unknown) => {
        if (!cancelled) setRatesError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (!cancelled) setLoadingRates(false);
      });
    return () => {
      cancelled = true;
    };
  }, [leagueShort, reloadTick]);

  const groups = useMemo(() => (meta ? groupLeagues(meta) : []), [meta]);

  const rows = useMemo<TableRow[]>(() => {
    if (!rates) return [];
    const q = query.trim().toLowerCase();
    const list = rates.currencies
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.apiId.includes(q) ||
          (zhName(c.apiId) ?? '').includes(query.trim()),
      )
      .map<TableRow>((c) => ({
        cur: c,
        zh: zhName(c.apiId),
        price: refCurrency === 'exalted' ? c.price : c.price / rates.divinePrice,
        priceAlt: refCurrency === 'exalted' ? c.price / rates.divinePrice : c.price,
        changePct: dayChangePct(c.history),
      }));

    const dir = sortDir;
    list.sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return dir * a.cur.name.localeCompare(b.cur.name);
        case 'change': {
          const av = a.changePct ?? Number.NEGATIVE_INFINITY;
          const bv = b.changePct ?? Number.NEGATIVE_INFINITY;
          return dir * (av - bv);
        }
        case 'quantity':
          return dir * (a.cur.quantity - b.cur.quantity);
        default:
          return dir * (a.price - b.price);
      }
    });
    return list;
  }, [rates, query, refCurrency, sortKey, sortDir]);

  function handleSort(key: SortKey): void {
    if (key === sortKey) {
      setSortDir((d) => (d === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 1 : -1);
    }
  }

  const snapshotDate = rates?.currencies[0]?.history.at(-1)?.date;

  if (metaError && !meta) {
    return (
      <section className="rates">
        <div className="panel">
          <div className="state state-error">
            <p>数据目录加载失败：{metaError}</p>
            <button type="button" className="btn" onClick={() => setReloadTick((t) => t + 1)}>
              重试
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rates">
      <div className="rates-head">
        <h2>每日通货汇率</h2>
        <p className="rates-desc">全部通货以崇高石（Exalted Orb）为基准计价，每日自动更新。</p>
      </div>

      {rates && (
        <div className="tiles">
          <div className="tile">
            <span className="tile-label">当前联赛</span>
            <span className="tile-value" title={rates.league}>
              {rates.league}
            </span>
          </div>
          <div className="tile">
            <span className="tile-label">数据更新</span>
            <span className="tile-value">{fmtBeijing(rates.fetchedAt)}</span>
            <span className="tile-note">北京时间 · 抓取时间</span>
          </div>
          <div className="tile">
            <span className="tile-label">价格快照</span>
            <span className="tile-value">{snapshotDate ?? '—'}</span>
            <span className="tile-note">poe2scout 每日 UTC 00:00 生成</span>
          </div>
          <div className="tile">
            <span className="tile-label">神圣石行情</span>
            <span className="tile-value">{fmtPrice(rates.divinePrice)} 崇高</span>
            <span className="tile-note">1 神圣 ≈ 该数量崇高</span>
          </div>
        </div>
      )}

      {meta && (
        <div className="controls">
          <label className="control">
            <span className="control-label">联赛</span>
            <select
              value={leagueShort || meta.defaultLeague}
              onChange={(e) => setSearchParams({ league: e.target.value })}
            >
              {groups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.list.map((l) => (
                    <option key={l.short} value={l.short}>
                      {l.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div className="control">
            <span className="control-label">计价单位</span>
            <div className="seg" role="group" aria-label="计价单位">
              <button
                type="button"
                className={`seg-btn${refCurrency === 'exalted' ? ' active' : ''}`}
                onClick={() => setRefCurrency('exalted')}
              >
                崇高石
              </button>
              <button
                type="button"
                className={`seg-btn${refCurrency === 'divine' ? ' active' : ''}`}
                onClick={() => setRefCurrency('divine')}
              >
                神圣石
              </button>
            </div>
          </div>

          <label className="control grow">
            <span className="control-label">搜索通货</span>
            <input
              type="search"
              placeholder="英文名 / 中文名 / api id"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      )}

      <div className="panel table-panel">
        {ratesError ? (
          <div className="state state-error">
            <p>汇率数据加载失败：{ratesError}</p>
            <button type="button" className="btn" onClick={() => setReloadTick((t) => t + 1)}>
              重试
            </button>
          </div>
        ) : loadingRates || !rates ? (
          <div className="state">加载中……</div>
        ) : (
          <CurrencyTable
            rows={rows}
            refCurrency={refCurrency}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
          />
        )}
      </div>

      <p className="rates-note">
        共 {rates?.currencies.length ?? 0} 种通货；日涨跌基于最近两个每日快照；行情数据聚合自交易站，
        仅供参考，交易请以游戏内实际为准。
      </p>
    </section>
  );
}
