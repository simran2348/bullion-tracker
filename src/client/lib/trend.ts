import type { MetalMarket, PriceSeries } from '../../shared/market';

export type RangeId = '1D' | '1W' | '1M' | '6M' | '1Y';
export type Mood = 'up' | 'down' | 'flat';

type Range = {
  series: keyof MetalMarket['series'];
  /** Trailing days to keep. Omit to use the whole series. */
  days?: number;
  label: string;
};

export const RANGES: Record<RangeId, Range> = {
  '1D': { series: 'day', label: 'past day' },
  '1W': { series: 'week', label: 'past week' },
  '1M': { series: 'year', days: 30, label: 'past month' },
  '6M': { series: 'year', days: 183, label: 'past 6 months' },
  '1Y': { series: 'year', label: 'past year' },
};

/** Moves smaller than this, in percent, read as "nothing happened". */
const FLAT_PERCENT = 0.15;

export const selectTrend = (
  metal: MetalMarket,
  rangeId: RangeId,
  factor: number
): PriceSeries => {
  const range = RANGES[rangeId];
  const { times, prices } = metal.series[range.series];
  const last = times[times.length - 1] ?? 0;
  const cutoff = range.days === undefined ? 0 : last - range.days * 86_400;
  const from = Math.max(
    0,
    times.findIndex((time) => time >= cutoff)
  );
  return {
    times: times.slice(from),
    prices: prices.slice(from).map((price) => price * factor),
  };
};

export const moodOf = (percent: number): Mood => {
  if (Math.abs(percent) < FLAT_PERCENT) return 'flat';
  return percent > 0 ? 'up' : 'down';
};

export const changeBetween = (from: number, to: number) => {
  const percent = from === 0 ? 0 : ((to - from) / from) * 100;
  return { amount: to - from, percent, mood: moodOf(percent) };
};
