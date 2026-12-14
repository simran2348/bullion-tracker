import type { PriceSeries } from '../../shared/market';
import { formatDay, toDateKey } from './format';

export type RangeId = '1D' | '1W' | '1M' | '6M' | '1Y';
export type Mood = 'up' | 'down' | 'flat';

export type Trend = PriceSeries & {
  /** What the change is measured over, such as "past week". */
  label: string;
  /** True when each day is cut down to its closing rate. */
  isDaily: boolean;
};

type LongRangeId = Exclude<RangeId, '1D'>;

const RANGE_IDS: readonly RangeId[] = ['1D', '1W', '1M', '6M', '1Y'];
const LONG_RANGES: Record<
  LongRangeId,
  { days: number; label: string; isDaily: boolean }
> = {
  '1W': { days: 7, label: 'past week', isDaily: false },
  '1M': { days: 30, label: 'past month', isDaily: false },
  '6M': { days: 183, label: 'past 6 months', isDaily: true },
  '1Y': { days: 365, label: 'past year', isDaily: true },
};

/** Moves smaller than this, in percent, read as "nothing happened". */
const FLAT_PERCENT = 0.15;

/**
 * The rate that stood when the range began, or -1 if our history is shorter.
 * For 1D that is the last rate of the working day before.
 */
const startOf = (times: number[], rangeId: RangeId) => {
  const last = times[times.length - 1] ?? 0;
  if (rangeId === '1D') {
    const today = toDateKey(last);
    return times.findLastIndex((time) => toDateKey(time) < today);
  }
  const begin = last - LONG_RANGES[rangeId].days * 86_400;
  return times.findLastIndex((time) => time <= begin);
};

/** The ranges our history is long enough to fill. */
export const rangesFor = ({ times }: PriceSeries) =>
  RANGE_IDS.filter((rangeId) => startOf(times, rangeId) !== -1);

const scale = (prices: number[], factor: number) =>
  prices.map((price) => price * factor);

/** The last rate of each day. */
const toClosing = ({ times, prices }: PriceSeries): PriceSeries => {
  const days = times.map(toDateKey);
  const isClosing = (_: number, index: number) =>
    days[index] !== days[index + 1];
  return { times: times.filter(isClosing), prices: prices.filter(isClosing) };
};

export const selectTrend = (
  series: PriceSeries,
  rangeId: RangeId,
  factor: number
): Trend => {
  const from = Math.max(0, startOf(series.times, rangeId));
  const { label, isDaily } =
    rangeId === '1D'
      ? { label: `since ${formatDay(series.times[from] ?? 0)}`, isDaily: false }
      : LONG_RANGES[rangeId];
  const part = {
    times: series.times.slice(from),
    prices: scale(series.prices.slice(from), factor),
  };
  return { ...(isDaily ? toClosing(part) : part), label, isDaily };
};

/** Everything we have, a rate a day, for comparing any two dates. */
export const selectHistory = (series: PriceSeries, factor: number): Trend => {
  const { times, prices } = toClosing(series);
  return {
    times,
    prices: scale(prices, factor),
    label: 'full history',
    isDaily: true,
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
