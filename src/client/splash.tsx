import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { MetalId } from '../shared/market';
import { Calculator } from './components/Calculator';
import { DateSpanPicker } from './components/DateSpanPicker';
import { PriceHero } from './components/PriceHero';
import { RateCards } from './components/RateCards';
import { Segmented } from './components/Segmented';
import { TrendChart } from './components/TrendChart';
import { market } from './data/market';
import { resolveSpan, spanOf, tapDate } from './lib/dateSpan';
import type { DateSpan } from './lib/dateSpan';
import {
  formatAgo,
  formatDateKey,
  formatRupees,
  formatSignedRupees,
  toDateKey,
} from './lib/format';
import { METALS } from './lib/metals';
import { getQuip } from './lib/quips';
import { RANGES, changeBetween, selectTrend } from './lib/trend';
import type { RangeId } from './lib/trend';

type ViewId = 'trend' | 'calculator';

const METAL_OPTIONS: readonly { id: MetalId; label: string }[] = [
  { id: 'gold', label: METALS.gold.name },
  { id: 'silver', label: METALS.silver.name },
  { id: 'platinum', label: METALS.platinum.name },
];
const RANGE_OPTIONS: readonly { id: RangeId | 'custom'; label: string }[] = [
  { id: '1D', label: '1D' },
  { id: '1W', label: '1W' },
  { id: '1M', label: '1M' },
  { id: '6M', label: '6M' },
  { id: '1Y', label: '1Y' },
  { id: 'custom', label: 'Custom' },
];
const VIEW_OPTIONS: readonly { id: ViewId; label: string }[] = [
  { id: 'trend', label: 'Trend' },
  { id: 'calculator', label: 'Calculator' },
];

export const Splash = () => {
  const [metalId, setMetalId] = useState<MetalId>('gold');
  const [purityLabel, setPurityLabel] = useState('24K');
  const [range, setRange] = useState<RangeId>('1M');
  /** Set while comparing two dates, which replaces the preset range. */
  const [dates, setDates] = useState<DateSpan | null>(null);
  const [view, setView] = useState<ViewId>('trend');
  const [pokes, setPokes] = useState(0);
  const [openedAt] = useState(() => Date.now());

  const info = METALS[metalId];
  const { price } = market.metals[metalId];
  const purity =
    info.purities.find(({ label }) => label === purityLabel) ??
    info.purities[0];
  const current = price * purity.factor;

  // The phone calculator works from today's rate, so it ignores the comparison.
  const span = view === 'trend' ? dates : null;
  // Comparing needs room to pick any date, so it always shows the full year.
  const shownRange = span ? '1Y' : range;
  const series = selectTrend(market.metals[metalId], shownRange, purity.factor);
  const dateAt = (index: number) => toDateKey(series.times[index] ?? 0);
  const last = series.prices.length - 1;

  const picked = span && resolveSpan(series, span);
  const startPrice = series.prices[picked?.start ?? 0] ?? current;
  const endPrice = series.prices[picked?.end ?? last] ?? current;
  const change = changeBetween(startPrice, endPrice);
  const difference = formatSignedRupees(change.amount);

  const getHeadline = () => {
    const unit = `per ${info.quoteLabel}`;
    if (!picked) {
      return {
        title: `${purity.item}, ${unit}`,
        value: formatRupees(current),
        detail: `${difference} ${RANGES[range].label}`,
      };
    }
    return {
      title:
        picked.end === null
          ? `${purity.item} since ${formatDateKey(dateAt(picked.start))}`
          : `${purity.item} change, ${unit}`,
      value: difference,
      detail: `${formatRupees(startPrice)} → ${formatRupees(endPrice)}`,
    };
  };
  const getBubble = () => {
    if (span?.to === null) return 'Now tap an end date.';
    if (span?.isDefault) return 'Tap a start date.';
    return getQuip(metalId, change.mood, pokes);
  };

  // On narrow posts only one of these shows at a time; wide posts fit both.
  const showOn = (id: ViewId) => (view === id ? 'flex' : 'hidden wide:flex');

  return (
    <main
      data-metal={metalId}
      className="flex h-dvh justify-center bg-(--flood) font-sans text-(--ink) transition-colors duration-300"
    >
      <div className="flex max-h-[600px] w-full max-w-[780px] flex-col gap-2.5 p-4">
        <Segmented
          label="Metal"
          size="lg"
          options={METAL_OPTIONS}
          value={metalId}
          onChange={setMetalId}
        />
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 wide:flex-row wide:gap-5">
          <div
            className={`flex min-h-0 min-w-0 flex-col gap-2 wide:flex-1 ${view === 'trend' ? 'flex-1' : ''}`}
          >
            <PriceHero
              {...getHeadline()}
              status={
                market.isSample
                  ? 'Sample data'
                  : formatAgo(market.updatedAt, openedAt)
              }
              change={change}
            />
            <div className={`min-h-0 flex-1 flex-col gap-1 ${showOn('trend')}`}>
              <TrendChart
                key={`${metalId}-${span ? 'custom' : range}`}
                name={info.name}
                series={series}
                range={shownRange}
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
                  options={RANGE_OPTIONS}
                  value={range}
                  onChange={(id) =>
                    id === 'custom' ? setDates(spanOf(series)) : setRange(id)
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
        <p className="text-center text-[10px] font-semibold wide:text-[11px] text-(--muted)">
          Estimated India rates before GST. Not financial advice.
        </p>
      </div>
    </main>
  );
};

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
