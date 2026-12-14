export type MetalId = 'gold' | 'silver' | 'platinum';

export type PriceSeries = {
  /** Unix seconds, oldest first. */
  times: number[];
  /** Same length as `times`, in the metal's quoted unit. */
  prices: number[];
};

export type MetalMarket = {
  /** Latest price in ₹ for the finest purity and quoted unit, before GST. */
  price: number;
  series: {
    /** Last 24 hours, every 15 minutes. */
    day: PriceSeries;
    /** Last 7 days, hourly. */
    week: PriceSeries;
    /** Last 12 months, daily. */
    year: PriceSeries;
  };
};

export type MarketSnapshot = {
  /** ISO 8601 time of the latest price. */
  updatedAt: string;
  /** True while the numbers are made up, so the UI can say so. */
  isSample: boolean;
  metals: Record<MetalId, MetalMarket>;
};
