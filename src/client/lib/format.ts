import type { RangeId } from './trend';

const TIME_ZONE = 'Asia/Kolkata';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const grams = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

const time = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});
const day = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: TIME_ZONE,
});
const fullDay = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const month = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

// The en-CA locale writes dates as yyyy-mm-dd.
const dateKey = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: TIME_ZONE,
});

/** The date in India, as yyyy-mm-dd. */
export const toDateKey = (seconds: number) =>
  dateKey.format(new Date(seconds * 1000));

export const formatDateKey = (key: string) =>
  fullDay.format(new Date(`${key}T12:00:00+05:30`));

export const formatRupees = (value: number) => rupees.format(value);

export const formatGrams = (value: number) => `${grams.format(value)} g`;

export const formatPercent = (value: number) =>
  `${Math.abs(value).toFixed(Math.abs(value) < 10 ? 2 : 1)}%`;

export const formatSignedRupees = (value: number) => {
  const size = rupees.format(Math.abs(value));
  if (Math.round(value) === 0) return size;
  // A narrow no-break space keeps the sign from touching the ₹.
  return `${value < 0 ? '−' : '+'}\u202f${size}`;
};

/** Compact axis labels in lakh or thousand: ₹1.35L, ₹47.5K. */
export const tickFormatter = (step: number, max: number) => {
  const [unit, suffix] = max >= 100_000 ? [100_000, 'L'] : [1000, 'K'];
  const decimals = Math.max(0, Math.ceil(-Math.log10(step / unit) - 1e-9));
  const isExact = (digits: number) =>
    Math.abs(Number((step / unit).toFixed(digits)) - step / unit) < 1e-9;
  const digits = isExact(decimals) ? decimals : decimals + 1;
  return (value: number) => `₹${(value / unit).toFixed(digits)}${suffix}`;
};

/** Label for a point on the chart, as precise as the range allows. */
export const formatPointDate = (seconds: number, range: RangeId) => {
  const date = new Date(seconds * 1000);
  if (range === '1D') return time.format(date);
  if (range === '1W') return `${day.format(date)}, ${time.format(date)}`;
  if (range === '1M') return day.format(date);
  return fullDay.format(date);
};

export const formatAxisDate = (seconds: number, range: RangeId) => {
  const date = new Date(seconds * 1000);
  if (range === '1D') return time.format(date);
  if (range === '6M' || range === '1Y') return month.format(date);
  return day.format(date);
};

export const formatAgo = (iso: string, now: number) => {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return 'Updated just now';
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Updated ${hours} hr ago`;
  return `Updated ${day.format(Date.parse(iso))}`;
};
