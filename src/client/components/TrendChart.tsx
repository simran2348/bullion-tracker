import { useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { useSize } from '../hooks/useSize';
import {
  formatAxisDate,
  formatPercent,
  formatPointDate,
  formatRupees,
  formatSignedRupees,
  tickFormatter,
} from '../lib/format';
import { changeBetween } from '../lib/trend';
import type { Mood, Trend } from '../lib/trend';
import { BUDDY_HEIGHT, BUDDY_WIDTH, IngotBuddy } from './IngotBuddy';

/** Headroom fits the ingot standing on the highest point. */
const PAD = { top: BUDDY_HEIGHT + 8, right: 28, bottom: 20, left: 46 };
const MAX_TILT = 16;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/** Round tick values covering the data: at least two, at most five. */
const getTicks = (min: number, max: number) => {
  const limit = (max - min) / 2 || 1;
  const power = 10 ** Math.floor(Math.log10(limit));
  const step =
    ([5, 2.5, 2, 1].find((multiple) => multiple * power <= limit) ?? 1) * power;
  const ticks: number[] = [];
  for (let tick = Math.ceil(min / step) * step; tick <= max; tick += step) {
    ticks.push(tick);
  }
  return { ticks, format: tickFormatter(step, max) };
};

/** Tick label widths at 12px, measured in Reddit Sans. Digits are all one width. */
const CHAR_WIDTHS: Record<string, number> = {
  '.': 2.7,
  ',': 2.9,
  '₹': 6.2,
  L: 5.9,
};
const DIGIT_WIDTH = 7.8;
/** The labels end 6px left of the plot. One more pixel keeps them clear. */
const LABEL_GAP = 7;

const labelWidth = (label: string) =>
  [...label].reduce((sum, char) => sum + (CHAR_WIDTHS[char] ?? DIGIT_WIDTH), 0);

const nearestIndex = (times: number[], target: number) => {
  const after = times.findIndex((time) => time >= target);
  if (after === -1) return times.length - 1;
  if (after === 0) return 0;
  const gapBefore = target - (times[after - 1] ?? 0);
  const gapAfter = (times[after] ?? 0) - target;
  return gapBefore < gapAfter ? after - 1 : after;
};

type Point = { x: number; y: number };

const toPath = (points: Point[]) =>
  points
    .map(
      ({ x, y }, index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    )
    .join('');

type TrendChartProps = {
  name: string;
  trend: Trend;
  mood: Mood;
  /** What the ingot says while he is at rest. */
  message: string;
  pokes: number;
  onPoke: () => void;
  /** The two points being compared. A null end is still to be picked. */
  compare: { start: number; end: number | null } | null;
  /** Called with the tapped point while comparing. */
  onPick: (index: number) => void;
};

/**
 * The trend line, with the ingot standing on it as the cursor. He rests on the
 * latest price and slides to whichever point is hovered or tapped. When two
 * points are compared, he rests on the one picked last.
 */
export const TrendChart = ({
  name,
  trend: { times, prices, label, isDaily },
  mood,
  message,
  pokes,
  onPoke,
  compare,
  onPick,
}: TrendChartProps) => {
  const { ref: frameRef, width, height } = useSize<HTMLDivElement>();
  const { ref: bubbleRef, ...bubble } = useSize<HTMLDivElement>();
  const [picked, setPicked] = useState<number | null>(null);

  const last = prices.length - 1;
  const rest = compare ? (compare.end ?? compare.start) : last;
  const active = Math.min(picked ?? rest, last);
  const start = times[0] ?? 0;
  const span = (times[last] ?? 0) - start || 1;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const { ticks, format: formatTick } = getTicks(min, max);
  // A quiet day needs long labels, such as ₹1.48400L, so the plot moves over.
  const plotLeft = Math.max(
    PAD.left,
    Math.ceil(Math.max(...ticks.map((tick) => labelWidth(formatTick(tick))))) +
      LABEL_GAP
  );

  const plotRight = Math.max(plotLeft + 1, width - PAD.right);
  const plotBottom = Math.max(PAD.top + 1, height - PAD.bottom);
  // Leave a little hill under the lowest point so the line never hits the axis.
  const floor = plotBottom - (plotBottom - PAD.top) * 0.12;
  const xAt = (seconds: number) =>
    plotLeft + ((seconds - start) / span) * (plotRight - plotLeft);
  const yAt = (price: number) =>
    floor - ((price - min) / (max - min || 1)) * (floor - PAD.top);

  const points = prices.map((price, index) => ({
    x: xAt(times[index] ?? start),
    y: yAt(price),
  }));
  const hillUnder = (part: Point[]) =>
    `${toPath(part)}V${plotBottom}H${part[0]?.x ?? plotLeft}Z`;

  // Until an end is picked, the span runs to the hovered point or the latest.
  const isPickingEnd = compare !== null && compare.end === null;
  const spanStart = compare?.start ?? 0;
  const spanEnd = compare?.end ?? (isPickingEnd ? (picked ?? last) : last);
  const spanPoints = points.slice(
    Math.min(spanStart, spanEnd),
    Math.max(spanStart, spanEnd) + 1
  );
  const spanEdges = compare ? [points[spanStart], points[spanEnd]] : [];
  const axisEnds = [
    { seconds: start, anchor: 'start' },
    { seconds: start + span, anchor: 'end' },
  ] as const;
  const axisMiddle = { seconds: start + span / 2, anchor: 'middle' } as const;
  // With only a few rates, a middle date would name a day that has none.
  const axisDates = last > 3 ? [...axisEnds, axisMiddle] : axisEnds;

  const spot = points[active] ?? { x: plotRight, y: floor };
  const before =
    points.findLast(({ x }) => x < spot.x - 10) ?? points[0] ?? spot;
  const slope = Math.atan2(spot.y - before.y, spot.x - before.x || 1);
  const tilt = clamp((slope * 180) / Math.PI, -MAX_TILT, MAX_TILT);

  // Float the bubble above the ingot, clear of any line it would cover. With no
  // room above, put it beside him instead.
  const head = spot.y - BUDDY_HEIGHT;
  const lineTopBetween = (left: number, right: number) =>
    Math.min(
      ...points.filter(({ x }) => x >= left && x <= right).map(({ y }) => y)
    );
  const centeredX = clamp(spot.x - bubble.width / 2, 0, width - bubble.width);
  const aboveY =
    Math.min(
      head - 8,
      lineTopBetween(centeredX - 4, centeredX + bubble.width + 4) - 6
    ) - bubble.height;
  const isAbove = aboveY >= 0;
  const side = spot.x > width / 2 ? -1 : 1;
  const cheek = spot.x + side * (BUDDY_WIDTH / 2 + 2);
  const besideX = side === 1 ? cheek + 9 : cheek - 9 - bubble.width;
  const bubbleX = isAbove ? centeredX : besideX;
  const bubbleY = isAbove
    ? aboveY
    : clamp(head, 0, PAD.top - 6 - bubble.height);
  const tailX = clamp(spot.x, bubbleX + 18, bubbleX + bubble.width - 18);
  const bubbleBottom = bubbleY + bubble.height;
  const bubbleEdge = side === 1 ? bubbleX + 1 : bubbleX + bubble.width - 1;
  const tail = isAbove
    ? `M${tailX - 6} ${bubbleBottom - 1}h12L${spot.x} ${Math.max(bubbleBottom + 5, head - 1)}Z`
    : `M${bubbleEdge} ${bubbleY + 9}v11L${cheek} ${head + 18}Z`;

  const indexUnder = (event: MouseEvent<HTMLDivElement>) => {
    const { left } = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - left - plotLeft) / (plotRight - plotLeft);
    return nearestIndex(times, start + clamp(ratio, 0, 1) * span);
  };
  const pick = (event: MouseEvent<HTMLDivElement>) => {
    if (compare) onPick(indexUnder(event));
    setPicked(compare ? null : indexUnder(event));
  };
  const hover = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') setPicked(indexUnder(event));
  };

  const isResting = active === rest;
  const preview = changeBetween(
    prices[Math.min(spanStart, active)] ?? 0,
    prices[Math.max(spanStart, active)] ?? 0
  );
  const price = formatRupees(prices[active] ?? 0);
  const date = formatPointDate(times[active] ?? 0, isDaily);

  return (
    <div
      ref={frameRef}
      className="relative min-h-0 flex-1"
      onPointerMove={hover}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setPicked(null);
      }}
      onClick={pick}
    >
      {/* Native slider, so keyboards and screen readers can walk the line. */}
      <input
        type="range"
        className="peer sr-only"
        min={0}
        max={last}
        value={active}
        onChange={(event) => setPicked(Number(event.target.value))}
        aria-label={`${name} price, ${label}`}
        aria-valuetext={`${price}, ${date}`}
      />
      <svg
        width={width}
        height={height}
        aria-hidden="true"
        className="absolute inset-0 rounded-xl outline-(--ink) peer-focus-visible:outline-2"
      >
        <path
          d={hillUnder(points)}
          fill="var(--hill)"
          opacity={compare ? 0.35 : 1}
        />
        {compare && <path d={hillUnder(spanPoints)} fill="var(--hill)" />}
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={plotLeft}
              x2={plotRight}
              y1={yAt(tick)}
              y2={yAt(tick)}
              stroke="var(--rule)"
            />
            <text
              x={plotLeft - 6}
              y={yAt(tick)}
              dy="0.35em"
              textAnchor="end"
              className="fill-(--muted) text-[12px] font-semibold tabular-nums"
            >
              {formatTick(tick)}
            </text>
          </g>
        ))}
        {axisDates.map(({ seconds, anchor }) => (
          <text
            key={anchor}
            x={xAt(seconds)}
            y={height - 5}
            textAnchor={anchor}
            className="fill-(--muted) text-[12px] font-semibold"
          >
            {formatAxisDate(seconds, span)}
          </text>
        ))}
        <g
          fill="none"
          stroke="var(--line)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d={toPath(points)} opacity={compare ? 0.3 : 1} />
          {compare && <path d={toPath(spanPoints)} />}
        </g>
        {spanEdges.map(
          (edge, index) =>
            edge && (
              <g key={index} stroke="var(--line)">
                <path d={`M${edge.x} ${edge.y}V${plotBottom}`} />
                <circle
                  cx={edge.x}
                  cy={edge.y}
                  r="4.5"
                  fill="var(--surface)"
                  strokeWidth="2.5"
                />
              </g>
            )
        )}
        {!isResting && (
          <line
            x1={spot.x}
            x2={spot.x}
            y1={spot.y}
            y2={plotBottom}
            stroke="var(--line)"
          />
        )}
        {bubble.width > 0 && <path d={tail} fill="var(--surface)" />}
        <circle
          cx={spot.x}
          cy={spot.y}
          r="5"
          fill="var(--line)"
          stroke="var(--hill)"
          strokeWidth="2"
        />
      </svg>
      <div
        ref={bubbleRef}
        style={{ transform: `translate(${bubbleX}px, ${bubbleY}px)` }}
        className="pointer-events-none absolute top-0 left-0 rounded-xl bg-(--surface) px-2.5 py-1 text-xs leading-[1.3] font-bold whitespace-nowrap wide:text-[13px]"
      >
        {isResting ? (
          message
        ) : (
          <>
            {isPickingEnd
              ? `${formatSignedRupees(preview.amount)} (${formatPercent(preview.percent)})`
              : price}
            <span className="block text-xs font-semibold text-(--muted)">
              {date}
            </span>
          </>
        )}
      </div>
      <button
        type="button"
        aria-label={`Poke the ${name.toLowerCase()} bar`}
        onClick={(event) => {
          event.stopPropagation();
          setPicked(null);
          onPoke();
        }}
        style={{
          transform: `translate(${spot.x - BUDDY_WIDTH / 2}px, ${head - 3}px) rotate(${tilt}deg)`,
        }}
        // While comparing, taps fall through him to the dates he is covering.
        className={`absolute top-0 left-0 origin-bottom cursor-pointer rounded-lg outline-(--ink) focus-visible:outline-2 ${compare ? 'pointer-events-none' : ''}`}
      >
        <span key={pokes} className="animate-hop block">
          <IngotBuddy mood={mood} />
        </span>
      </button>
    </div>
  );
};
