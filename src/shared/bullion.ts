import { METAL_IDS } from './market';
import type { MetalId } from './market';

/** What moderators choose for the rates in their subreddit. */
export type BullionProperties = {
  /** Added to the metal and making charge in the calculator. */
  gstPercent: number;
  /**
   * The metal the post opens in, for anyone who has not picked one, and the
   * one listed first.
   */
  coreMetal: MetalId;
};

export const DEFAULT_CORE_METAL: MetalId = 'gold';

/** The core metal first, then the others in their usual order. */
export const orderMetals = (coreMetal: MetalId): MetalId[] => [
  coreMetal,
  ...METAL_IDS.filter((metalId) => metalId !== coreMetal),
];

/** India's GST on gold, silver and platinum, until moderators change it. */
export const DEFAULT_GST_PERCENT = 3;

/** The highest GST rate moderators can set. */
export const MAX_GST_PERCENT = 40;

const percent = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** Such as "3" or "1.5", for "GST 3%". */
export const formatGstPercent = (value: number) => percent.format(value);
