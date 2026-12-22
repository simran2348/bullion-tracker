import { Fragment, useState } from 'react';
import type { Market, MetalId } from '../../shared/market';
import { formatDay, formatRupees, sessionOf } from '../lib/format';
import { METALS } from '../lib/metals';
import { changeBetween, selectTrend } from '../lib/trend';
import { ChangeBadge } from './ChangeBadge';

type Quote = {
  metalId: MetalId;
  /** Such as "24K gold, 10 g". */
  label: string;
  price: number;
  /** When IBJA set the rate, as "14 Dec PM". */
  setAt: string;
  /** What the change is measured from, such as "since 12 Dec". */
  since: string;
  change: ReturnType<typeof changeBetween>;
};

/** The latest rate against the last one of the working day before. */
const quoteOf = (market: Market, metalId: MetalId): Quote => {
  const { times, prices, label } = selectTrend(market[metalId], '1D', 1);
  const price = prices.at(-1) ?? 0;
  const time = times.at(-1) ?? 0;
  const { item } = METALS[metalId].purities[0];
  return {
    metalId,
    label: `${item}, ${METALS[metalId].quoteLabel}`,
    price,
    setAt: `${formatDay(time)} ${sessionOf(time)}`,
    since: label,
    change: changeBetween(prices[0] ?? price, price),
  };
};

/** A tiny bar of the metal, in that metal's colours. */
const MiniIngot = ({ metalId }: { metalId: MetalId }) => (
  <svg
    data-metal={metalId}
    viewBox="0 0 20 14"
    className="h-3.5 w-5 shrink-0"
    stroke="var(--outline)"
    strokeWidth="1.3"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5.6 1.2h8.8l2.4 3H3.2Z" fill="var(--ingot-top)" />
    <path d="M3.2 4.2h13.6l1.8 8.6H1.4Z" fill="var(--ingot)" />
  </svg>
);

/** A dotted line between the parts of the ticker. */
const Divider = () => (
  <span className="mx-3.5 h-9 shrink-0 border-l-2 border-dotted border-(--dots)" />
);

const TickerItem = ({
  quote,
  showDate,
}: {
  quote: Quote;
  showDate: boolean;
}) => (
  <div className="flex shrink-0 items-center gap-2 leading-tight">
    <MiniIngot metalId={quote.metalId} />
    <div>
      <p className="text-center text-xs font-semibold whitespace-nowrap text-(--muted)">
        {quote.label}
        {showDate && `, ${quote.setAt}`}
      </p>
      <p className="flex items-center justify-center gap-1.5 text-[15px] font-extrabold tracking-tight whitespace-nowrap">
        {formatRupees(quote.price)}
        <ChangeBadge {...quote.change} isPlain />
      </p>
    </div>
  </div>
);

/**
 * One lap of the ticker. Two of them side by side make the loop seamless, so
 * each lap ends on a divider, ready for the next one to start.
 */
const TickerLap = ({ quotes }: { quotes: Quote[] }) => {
  // Normally all three rates are from the same session, so say it once.
  const isOneSession = quotes.every(({ setAt }) => setAt === quotes[0]?.setAt);
  return (
    <div className="flex shrink-0 items-center">
      {isOneSession && (
        <>
          <p className="shrink-0 text-center text-xs leading-tight font-bold whitespace-nowrap">
            IBJA
            <br />
            {quotes[0]?.setAt}
          </p>
          <Divider />
        </>
      )}
      {quotes.map((quote) => (
        <Fragment key={quote.metalId}>
          <TickerItem quote={quote} showDate={!isOneSession} />
          <Divider />
        </Fragment>
      ))}
    </div>
  );
};

/**
 * Scrolls right to left. Pressing on it holds it still, and so does a mouse
 * resting on it. A swipe that starts on it lets go, so the feed still scrolls.
 */
const Ticker = ({
  market,
  metalOrder,
}: {
  market: Market;
  metalOrder: readonly MetalId[];
}) => {
  const [isHeld, setIsHeld] = useState(false);
  const quotes = metalOrder.map((metalId) => quoteOf(market, metalId));
  const release = () => setIsHeld(false);
  return (
    <>
      <ul className="sr-only">
        {quotes.map((quote) => (
          <li key={quote.metalId}>
            {quote.label}, {quote.setAt}: {formatRupees(quote.price)},{' '}
            <ChangeBadge {...quote.change} /> {quote.since}
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        onPointerDown={() => setIsHeld(true)}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        // The gap sits outside the laps, so they stay identical and loop cleanly.
        className="ticker-fade h-full overflow-hidden pl-3.5"
      >
        <div
          style={isHeld ? { animationPlayState: 'paused' } : undefined}
          className="animate-ticker flex h-full w-max"
        >
          <TickerLap quotes={quotes} />
          <TickerLap quotes={quotes} />
        </div>
      </div>
    </>
  );
};

type RatesTickerProps = {
  /** Null until the rates load. The Visit button works either way. */
  market: Market | null;
  /** The subreddit's core metal first. */
  metalOrder: readonly MetalId[];
  onOpen: () => void;
};

const metalList = new Intl.ListFormat('en-IN', {
  style: 'long',
  type: 'conjunction',
});

/** Such as "Silver, gold and platinum rates". */
const listMetals = (metalOrder: readonly MetalId[]) => {
  const list = metalList.format(
    metalOrder.map((metalId) => METALS[metalId].name.toLowerCase())
  );
  return `${list.charAt(0).toUpperCase()}${list.slice(1)} rates`;
};

/** Today's rates for all three metals, and a button to the full tracker. */
export const RatesTicker = ({
  market,
  metalOrder,
  onOpen,
}: RatesTickerProps) => (
  <div className="flex h-14 shrink-0 gap-2">
    <section
      aria-label="Today’s rates"
      className="min-w-0 flex-1 overflow-hidden rounded-xl bg-(--surface)"
    >
      {market ? (
        <Ticker market={market} metalOrder={metalOrder} />
      ) : (
        <p className="flex h-full items-center px-3.5 text-[13px] font-bold">
          {listMetals(metalOrder)}
        </p>
      )}
    </section>
    <button
      type="button"
      onClick={onOpen}
      className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-[2.5px] border-(--ink) pr-3 pl-4 text-[15px] font-bold outline-offset-2 outline-(--ink) focus-visible:outline-2"
    >
      Visit<span className="sr-only"> the rates page</span>
      <svg
        viewBox="0 0 16 16"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m6 3 5 5-5 5" />
      </svg>
    </button>
  </div>
);
