import type { Market } from '../../shared/market';
import { formatDay, formatRupees, sessionOf } from '../lib/format';
import { changeBetween, selectTrend } from '../lib/trend';
import { ChangeBadge } from './ChangeBadge';

type RatesTeaserProps = {
  /** Null until the rates load. The button works either way. */
  market: Market | null;
  onOpen: () => void;
};

const GoldRate = ({ market }: { market: Market }) => {
  const { times, prices } = selectTrend(market.gold, '1D', 1);
  const price = prices[prices.length - 1] ?? 0;
  const pricedAt = times[times.length - 1] ?? 0;
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-[11px] font-semibold text-(--muted)">
        24K gold per 10 g, {formatDay(pricedAt)} {sessionOf(pricedAt)}
      </span>
      <span className="flex items-center gap-2 text-[17px] leading-tight font-extrabold tracking-tight">
        {formatRupees(price)}
        <ChangeBadge {...changeBetween(prices[0] ?? price, price)} />
      </span>
    </span>
  );
};

/** Shows today's gold rate, and opens the full tracker. */
export const RatesTeaser = ({ market, onOpen }: RatesTeaserProps) => (
  <button
    type="button"
    onClick={onOpen}
    className="flex h-14 w-full cursor-pointer items-center gap-2.5 rounded-xl bg-(--surface) px-3.5 text-left outline-offset-2 outline-(--ink) focus-visible:outline-2"
  >
    {market && <GoldRate market={market} />}
    <span
      className={`flex items-center gap-1 text-[13px] font-bold whitespace-nowrap ${market ? '' : 'w-full justify-between'}`}
    >
      {market ? 'Rates' : 'See gold, silver and platinum rates'}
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
    </span>
  </button>
);
