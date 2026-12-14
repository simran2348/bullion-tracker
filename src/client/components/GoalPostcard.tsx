import type { Community } from '../../shared/community';
import { formatCount, formatDay, formatFullDay } from '../lib/format';
import { IngotBuddy } from './IngotBuddy';

const Stamp = () => (
  <div className="stamp grid h-21 w-18 place-items-center bg-(--ink) p-2">
    <div className="grid size-full place-items-center bg-(--flood) pt-1">
      <IngotBuddy mood="up" />
    </div>
  </div>
);

const Postmark = ({ date }: { date: string }) => (
  <svg
    viewBox="0 0 120 64"
    className="absolute top-13 -left-1.5 w-28 -rotate-8 animate-postmark"
    fill="none"
    stroke="var(--up)"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="29" />
    <circle cx="32" cy="32" r="23" strokeWidth="1.2" />
    <path d="M64 20q7-5 14 0t14 0 14 0 14 0M64 32q7-5 14 0t14 0 14 0 14 0M64 44q7-5 14 0t14 0 14 0 14 0" />
    <text
      x="32"
      y="36"
      textAnchor="middle"
      className="fill-(--up) stroke-none text-[11px] font-extrabold"
    >
      {date}
    </text>
  </svg>
);

type GoalPostcardProps = {
  community: Community;
  reachedAt: number;
};

/** Takes over from the progress bar once the goal is reached. */
export const GoalPostcard = ({
  community: { name, members, goal },
  reachedAt,
}: GoalPostcardProps) => (
  <section className="flex w-full max-w-[420px] -rotate-1 animate-postcard gap-3 rounded-lg bg-(--surface) p-4 shadow-[0_6px_0_var(--rule)]">
    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
      <h1 className="text-[26px] leading-[1.05] font-black tracking-tight">
        Goal achieved!
      </h1>
      <p className="text-sm leading-snug font-semibold">
        <span className="block font-extrabold wrap-anywhere">r/{name}</span>
        reached {formatCount(goal)} members on{' '}
        <span className="whitespace-nowrap">{formatFullDay(reachedAt)}</span>.
      </p>
      <p className="text-xs font-semibold text-(--muted)">
        Thank you for being here.
      </p>
    </div>
    <div className="relative flex w-25 shrink-0 flex-col items-end justify-between gap-8 border-l-2 border-(--rule)">
      <Stamp />
      <Postmark date={formatDay(reachedAt)} />
      <p className="w-full pl-3 text-xs font-semibold">
        <span className="block border-b-2 border-(--rule) pb-0.5">
          To: all of us
        </span>
        <span className="block border-b-2 border-(--rule) pt-1.5 pb-0.5 tabular-nums">
          {formatCount(members)} now
        </span>
      </p>
    </div>
  </section>
);
