const TIME_ZONE = 'Asia/Kolkata';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const grams = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const count = new Intl.NumberFormat('en-IN');

const day = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: TIME_ZONE,
});
const dayAndTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});
const fullDay = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const weekday = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  timeZone: TIME_ZONE,
});
const clockTime = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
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

export const formatCount = (value: number) => count.format(value);

/** Today's date in India, such as "Fri, 18 Dec 2026". */
export const formatClockDay = (ms: number) =>
  `${weekday.format(new Date(ms))}, ${fullDay.format(new Date(ms))}`;

/** The time in India to the second, such as "2:05:09 pm". */
export const formatClockTime = (ms: number) => clockTime.format(new Date(ms));

export const formatFullDay = (seconds: number) =>
  fullDay.format(new Date(seconds * 1000));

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

export const formatDay = (seconds: number) =>
  day.format(new Date(seconds * 1000));

export const formatDayAndTime = (seconds: number) =>
  `${dayAndTime.format(new Date(seconds * 1000))} IST`;

/** IBJA's name for the rate: AM is stamped 12:00 in India, and PM 17:00. */
export const sessionOf = (seconds: number) =>
  (seconds / 3600 + 5.5) % 24 < 15 ? 'AM' : 'PM';

/** Label for a point on the chart. A closing rate stands for its whole day. */
export const formatPointDate = (seconds: number, isDaily: boolean) =>
  isDaily
    ? formatFullDay(seconds)
    : `${formatDay(seconds)}, ${sessionOf(seconds)}`;

/** Days for a short axis, months once it covers about four of them. */
export const formatAxisDate = (seconds: number, spanSeconds: number) =>
  spanSeconds > 120 * 86_400
    ? month.format(new Date(seconds * 1000))
    : formatDay(seconds);
