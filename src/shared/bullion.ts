/** What moderators choose for the rates in their subreddit. */
export type BullionProperties = {
  /** Added to the metal and making charge in the calculator. */
  gstPercent: number;
};

/** India's GST on gold, silver and platinum, until moderators change it. */
export const DEFAULT_GST_PERCENT = 3;

/** The highest GST rate moderators can set. */
export const MAX_GST_PERCENT = 40;

const percent = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** Such as "3" or "1.5", for "GST 3%". */
export const formatGstPercent = (value: number) => percent.format(value);
