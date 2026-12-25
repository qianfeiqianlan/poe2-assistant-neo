import type { DataMeta, LeagueRates } from './types';

/**
 * 数据文件由 GitHub Action 每天定时抓取后提交到 public/data，
 * 网站运行时直接读同源静态 JSON，不依赖第三方 API。
 */

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`加载 ${url} 失败：HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function loadMeta(): Promise<DataMeta> {
  return getJson<DataMeta>('data/meta.json');
}

const ratesCache = new Map<string, Promise<LeagueRates>>();

export function loadLeagueRates(short: string): Promise<LeagueRates> {
  let p = ratesCache.get(short);
  if (!p) {
    p = getJson<LeagueRates>(`data/rates/${encodeURIComponent(short)}.json`);
    ratesCache.set(short, p);
    p.catch(() => ratesCache.delete(short));
  }
  return p;
}
