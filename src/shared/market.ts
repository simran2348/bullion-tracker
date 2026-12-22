export type MetalId = 'gold' | 'silver' | 'platinum';

export const METAL_IDS: readonly MetalId[] = ['gold', 'silver', 'platinum'];

export const METAL_NAMES: Record<MetalId, string> = {
  gold: 'Gold',
  silver: 'Silver',
  platinum: 'Platinum',
};

export const isMetalId = (value: unknown): value is MetalId =>
  METAL_IDS.some((metalId) => metalId === value);

/** Published rates, oldest first. IBJA sets two each working day: AM and PM. */
export type PriceSeries = {
  /** Unix seconds. AM rates are stamped 12:00 India time, PM rates 17:00. */
  times: number[];
  /** ₹ for 999 purity before GST: per 10 g, or per kg for silver. */
  prices: number[];
};

export type MetalRates = PriceSeries & {
  /** Unix seconds when we last got this metal's rates from the price API. */
  refreshedAt: number;
};

export type Market = Record<MetalId, MetalRates>;
