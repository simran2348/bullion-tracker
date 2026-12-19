import { useState } from 'react';
import type { Market, MetalId } from '../../shared/market';
import { Calculator } from './Calculator';
import { DateSpanPicker } from './DateSpanPicker';
import { Disclaimer } from './Disclaimer';
import { PriceHero } from './PriceHero';
import { RateCards } from './RateCards';
import { Segmented } from './Segmented';
import { TrendChart } from './TrendChart';
import { resolveSpan, spanOf, tapDate } from '../lib/dateSpan';
import type { DateSpan } from '../lib/dateSpan';
import {
  formatDay,
  formatDayAndTime,
  formatDateKey,
  formatRupees,
  formatSignedRupees,
  sessionOf,
  toDateKey,
} from '../lib/format';
import { METALS } from '../lib/metals';
import { getQuip } from '../lib/quips';
import {
  changeBetween,
  rangesFor,
  selectHistory,
  selectTrend,
} from '../lib/trend';
import type { RangeId } from '../lib/trend';

type ViewId = 'trend' | 'calculator';

const METAL_OPTIONS: readonly { id: MetalId; label: string }[] = [
  { id: 'gold', label: METALS.gold.name },
  { id: 'silver', label: METALS.silver.name },
  { id: 'platinum', label: METALS.platinum.name },
];
const VIEW_OPTIONS: readonly { id: ViewId; label: string }[] = [
  { id: 'trend', label: 'Trend' },
  { id: 'calculator', label: 'Calculator' },
];

type TrackerProps = {
  market: Market;
  /** Shared with the home page, so the colours stay the same between them. */
  metalId: MetalId;
  onMetalChange: (metalId: MetalId) => void;
  onHome: () => void;
  /** The GST rate the subreddit's moderators set, for the calculator. */
  gstPercent: number;
};

export const Tracker = ({
  market,
  metalId,
  onMetalChange,
  onHome,
  gstPercent,
}: TrackerProps) => {
  const [purityLabel, setPurityLabel] = useState('24K');
  const [range, setRange] = useState<RangeId>('1M');
  /** Set while comparing two dates, which replaces the preset range. */
  const [dates, setDates] = useState<DateSpan | null>(null);
  const [view, setView] = useState<ViewId>('trend');
  const [pokes, setPokes] = useState(0);

  const info = METALS[metalId];
  const rates = market[metalId];
  const price = rates.prices[rates.prices.length - 1] ?? 0;
  const pricedAt = rates.times[rates.times.length - 1] ?? 0;
  const purity =
    info.purities.find(({ label }) => label === purityLabel) ??
    info.purities[0];
  const current = price * purity.factor;

  // The phone calculator works from today's rate, so it ignores the comparison.
  const span = view === 'trend' ? dates : null;
  // Comparing needs room to pick any date, so it shows everything we have.
  const trend = span
    ? selectHistory(rates, purity.factor)
    : selectTrend(rates, range, purity.factor);
  const dateAt = (index: number) => toDateKey(trend.times[index] ?? 0);
  const last = trend.prices.length - 1;

  const picked = span && resolveSpan(trend, span);
  const startPrice = trend.prices[picked?.start ?? 0] ?? current;
  const endPrice = trend.prices[picked?.end ?? last] ?? current;
  const change = changeBetween(startPrice, endPrice);
  const difference = formatSignedRupees(change.amount);

  const getHeadline = () => {
    const unit = `per ${info.quoteLabel}`;
    if (!picked) {
      return {
        title: `${purity.item}, ${unit}`,
        status: `${sessionOf(pricedAt)} rate, ${formatDay(pricedAt)}`,
        value: formatRupees(current),
        detail: `${difference} ${trend.label}`,
      };
    }
    return {
      title:
        picked.end === null
          ? `${purity.item} since ${formatDateKey(dateAt(picked.start))}`
          : `${purity.item} change, ${unit}`,
      status: 'Closing rates',
      value: difference,
      detail: `${formatRupees(startPrice)} → ${formatRupees(endPrice)}`,
    };
  };
  const getBubble = () => {
    if (span?.to === null) return 'Now tap an end date.';
    if (span?.isDefault) return 'Tap a start date.';
    return getQuip(metalId, change.mood, pokes);
  };

  const rangeOptions: { id: RangeId | 'custom'; label: string }[] = [
    ...rangesFor(rates).map((id) => ({ id, label: id })),
    { id: 'custom', label: 'Custom' },
  ];

  // On narrow posts only one of these shows at a time; wide posts fit both.
  const showOn = (id: ViewId) => (view === id ? 'flex' : 'hidden wide:flex');

  return (
    <main
      data-metal={metalId}
      className="flex h-dvh justify-center bg-(--flood) font-sans text-(--ink) transition-colors duration-300"
    >
      <div className="flex max-h-[600px] w-full max-w-[780px] flex-col gap-2.5 p-4">
        <nav className="flex gap-1.5">
          <button
            type="button"
            aria-label="Back to the member goal"
            onClick={onHome}
            className="grid w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-(--rule) outline-offset-2 outline-(--ink) focus-visible:outline-2"
          >
            <svg
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <div className="min-w-0 flex-1">
            <Segmented
              label="Metal"
              size="lg"
              options={METAL_OPTIONS}
              value={metalId}
              onChange={onMetalChange}
            />
          </div>
        </nav>
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 wide:flex-row wide:gap-5">
          <div
            className={`flex min-h-0 min-w-0 flex-col gap-2 wide:flex-1 ${view === 'trend' ? 'flex-1' : ''}`}
          >
            <PriceHero {...getHeadline()} change={change} />
            <div className={`min-h-0 flex-1 flex-col gap-1 ${showOn('trend')}`}>
              <TrendChart
                key={`${metalId}-${span ? 'custom' : range}`}
                name={info.name}
                trend={trend}
                mood={change.mood}
                message={getBubble()}
                pokes={pokes}
                onPoke={() => setPokes(pokes + 1)}
                compare={picked}
                onPick={(index) => {
                  if (span) setDates(tapDate(span, dateAt(index)));
                }}
              />
              {span ? (
                <DateSpanPicker
                  span={span}
                  min={dateAt(0)}
                  max={dateAt(last)}
                  onChange={setDates}
                  onClose={() => setDates(null)}
                />
              ) : (
                <Segmented
                  label="Time range"
                  options={rangeOptions}
                  value={range}
                  onChange={(id) =>
                    id === 'custom'
                      ? setDates(spanOf(selectHistory(rates, 1)))
                      : setRange(id)
                  }
                />
              )}
            </div>
          </div>
          <div
            className={`flex min-h-0 flex-col gap-2.5 wide:w-[290px] ${view === 'calculator' ? 'flex-1' : ''} wide:flex-none`}
          >
            <RateCards
              purities={info.purities}
              price={price}
              selected={purity.label}
              onSelect={setPurityLabel}
            />
            <div className={`min-h-0 flex-1 flex-col ${showOn('calculator')}`}>
              <Calculator
                item={purity.item}
                pricePerGram={current / info.quoteGrams}
                gstPercent={gstPercent}
              />
            </div>
          </div>
        </div>
        <div className="wide:hidden">
          <Segmented
            label="View"
            size="lg"
            options={VIEW_OPTIONS}
            value={view}
            onChange={setView}
          />
        </div>
        <footer className="flex items-center justify-between gap-2 text-xs leading-tight font-semibold text-(--muted)">
          <p>
            <span className="block">
              {purity.isDerived
                ? 'Worked out from IBJA’s 999 rate'
                : 'Rates from IBJA (ibjarates.com)'}
            </span>
            Last refreshed {formatDayAndTime(rates.refreshedAt)}
          </p>
          <Disclaimer />
        </footer>
      </div>
    </main>
  );
};
