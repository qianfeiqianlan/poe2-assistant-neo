import type { SyntheticEvent } from 'react';
import { fmtPct, fmtPrice, fmtQty } from '../lib/format';
import type { CurrencyRate } from '../lib/types';
import Sparkline from './Sparkline';

export type SortKey = 'name' | 'price' | 'change' | 'quantity';
export type SortDir = 1 | -1;
export type RefCurrency = 'exalted' | 'divine';

export interface TableRow {
  cur: CurrencyRate;
  zh: string | undefined;
  /** 主单位价格（由 refCurrency 决定） */
  price: number;
  /** 换算列价格（另一单位） */
  priceAlt: number;
  changePct: number | null;
}

interface SortableThProps {
  label: string;
  sortKeyValue: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  className?: string;
}

function SortableTh({ label, sortKeyValue, sortKey, sortDir, onSort, className }: SortableThProps) {
  const active = sortKey === sortKeyValue;
  return (
    <th
      className={`${className ?? ''}`}
      aria-sort={active ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        className={`th-btn${active ? ' active' : ''}`}
        onClick={() => onSort(sortKeyValue)}
      >
        {label}
        <span className="arrow" aria-hidden="true">
          {active ? (sortDir === 1 ? '▲' : '▼') : '↕'}
        </span>
      </button>
    </th>
  );
}

function hideBrokenIcon(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.visibility = 'hidden';
}

interface CurrencyTableProps {
  rows: TableRow[];
  refCurrency: RefCurrency;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
}

export default function CurrencyTable({
  rows,
  refCurrency,
  sortKey,
  sortDir,
  onSort,
}: CurrencyTableProps) {
  return (
    <div className="table-wrap">
      <table className="rate-table">
        <thead>
          <tr>
            <SortableTh
              label="通货"
              sortKeyValue="name"
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={onSort}
              className="col-name"
            />
            <SortableTh
              label={refCurrency === 'exalted' ? '汇率（崇高石）' : '汇率（神圣石）'}
              sortKeyValue="price"
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={onSort}
              className="num col-price"
            />
            <th className="th-plain num col-alt">
              {refCurrency === 'exalted' ? '≈ 神圣石' : '≈ 崇高石'}
            </th>
            <SortableTh
              label="日涨跌"
              sortKeyValue="change"
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={onSort}
              className="num col-change"
            />
            <th className="th-plain col-spark">7 日走势</th>
            <SortableTh
              label="成交量"
              sortKeyValue="quantity"
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={onSort}
              className="num col-qty"
            />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ cur, zh, price, priceAlt, changePct }) => (
            <tr key={cur.apiId}>
              <td className="col-name">
                <div className="cur-cell">
                  {cur.icon && (
                    <img
                      className="cur-icon"
                      src={cur.icon}
                      alt=""
                      loading="lazy"
                      onError={hideBrokenIcon}
                    />
                  )}
                  <div className="cur-names">
                    <span className="cur-name">{cur.name}</span>
                    {zh && <span className="cur-zh">{zh}</span>}
                  </div>
                </div>
              </td>
              <td className="num col-price">
                <span className="price">{fmtPrice(price)}</span>
              </td>
              <td className="num col-alt muted">{fmtPrice(priceAlt)}</td>
              <td
                className={`num col-change ${
                  changePct === null ? 'muted' : changePct >= 0 ? 'up' : 'down'
                }`}
              >
                {fmtPct(changePct)}
              </td>
              <td className="col-spark">
                <Sparkline points={cur.history.map((h) => h.price)} />
              </td>
              <td className="num col-qty muted">{fmtQty(cur.quantity)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="empty">
                没有匹配的通货
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
