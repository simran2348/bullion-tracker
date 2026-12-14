import type { PriceSeries } from '../../shared/market';
import { toDateKey } from './format';

/** Two calendar dates in India, as yyyy-mm-dd. */
export type DateSpan = {
  from: string;
  /** Null while the start is chosen and the end is still to come. */
  to: string | null;
  /** True until the user changes the dates we started them off with. */
  isDefault?: boolean;
};

const inOrder = (from: string, to: string): DateSpan =>
  from <= to ? { from, to } : { from: to, to: from };

/** Tapping a date starts a new span, or finishes the one in progress. */
export const tapDate = (span: DateSpan, date: string): DateSpan =>
  span.to === null ? inOrder(span.from, date) : { from: date, to: null };

/** Typed dates can be out of range or backwards. Fix them once editing ends. */
export const tidySpan = (
  { from, to }: DateSpan,
  min: string,
  max: string
): DateSpan => {
  const fit = (date: string) => {
    if (date < min) return min;
    return date > max ? max : date;
  };
  return to === null ? { from: fit(from), to } : inOrder(fit(from), fit(to));
};

/** The last price on or before a date, since markets close at weekends. */
const indexOnDate = (times: number[], date: string) => {
  const endOfDay = Date.parse(`${date}T23:59:59+05:30`) / 1000;
  return Math.max(
    0,
    times.findLastIndex((time) => time <= endOfDay)
  );
};

export const resolveSpan = ({ times }: PriceSeries, { from, to }: DateSpan) => {
  const start = indexOnDate(times, from);
  if (to === null) return { start, end: null };
  const end = indexOnDate(times, to);
  return { start: Math.min(start, end), end: Math.max(start, end) };
};

export const spanOf = ({ times }: PriceSeries): DateSpan => ({
  from: toDateKey(times[0] ?? 0),
  to: toDateKey(times[times.length - 1] ?? 0),
  isDefault: true,
});
