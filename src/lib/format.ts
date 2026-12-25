/** 数字与时间的展示格式化 */

/** 价格：大数千分位，小数保留有效位 */
export function fmtPrice(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (abs >= 1) return n.toFixed(2);
  if (abs >= 0.01) return n.toFixed(4);
  return n.toPrecision(3);
}

/** 成交量：中文单位（万/亿） */
export function fmtQty(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)} 亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(1)} 万`;
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

/** 涨跌百分比 */
export function fmtPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '—';
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
}

/** 相邻两天快照的涨跌幅（%），不足两天返回 null */
export function dayChangePct(history: Array<{ price: number }>): number | null {
  if (history.length < 2) return null;
  const prev = history[history.length - 2].price;
  const last = history[history.length - 1].price;
  if (!(prev > 0)) return null;
  return ((last - prev) / prev) * 100;
}

/** ISO 时间 -> 北京时间展示 */
export function fmtBeijing(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
