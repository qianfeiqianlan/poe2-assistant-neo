/** public/data 下 JSON 数据的类型定义（与 scripts/fetch-rates.ts 的输出结构对应） */

export interface LeagueInfo {
  name: string;
  short: string;
  isCurrent: boolean;
  /** 1 神圣石 = X 崇高石 */
  divinePrice: number;
  baseCurrencyText: string;
}

export interface RatePoint {
  /** YYYY-MM-DD */
  date: string;
  price: number;
  quantity: number;
}

export interface CurrencyRate {
  apiId: string;
  name: string;
  icon: string;
  /** 当前价（以崇高石计价） */
  price: number;
  quantity: number;
  /** 按日期升序的每日快照 */
  history: RatePoint[];
}

export interface LeagueRates {
  league: string;
  short: string;
  isCurrent: boolean;
  fetchedAt: string;
  baseCurrency: 'exalted';
  divinePrice: number;
  currencies: CurrencyRate[];
}

export interface DataMeta {
  generatedAt: string;
  source: string;
  defaultLeague: string;
  leagues: LeagueInfo[];
}
