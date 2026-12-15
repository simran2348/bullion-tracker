import type { Ref } from 'react';
import type { MetalId } from '../../shared/market';
import { POSTMARK_WAVES } from '../lib/buddyShapes';
import type { GoalCardText } from '../lib/goalCardImage';
import { METALS, nextMetalId } from '../lib/metals';
import { IngotBuddy } from './IngotBuddy';

type SwitchProps = {
  metalId: MetalId;
  onSwitchMetal: () => void;
};

/** The ingot on the stamp turns the post to the next metal, like the one on the bar. */
const Stamp = ({ metalId, onSwitchMetal }: SwitchProps) => (
  <button
    type="button"
    aria-label={`Change the colours to ${METALS[nextMetalId(metalId)].name.toLowerCase()}`}
    onClick={onSwitchMetal}
    className="cursor-pointer outline-offset-2 outline-(--ink) focus-visible:outline-2"
  >
    <span className="stamp grid h-21 w-18 place-items-center bg-(--ink) p-2">
      <span className="grid size-full place-items-center bg-(--flood) pt-1">
        <IngotBuddy mood="up" />
      </span>
    </span>
  </button>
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
    <path d={POSTMARK_WAVES} />
    <text
      x="32"
      y="36"
      textAnchor="middle"
      className="fill-(--up) stroke-none text-[13px] font-extrabold"
    >
      {date}
    </text>
  </svg>
);

type GoalPostcardProps = SwitchProps & {
  card: GoalCardText;
  /** The card is drawn from this element's colours when a moderator posts it. */
  ref?: Ref<HTMLElement>;
};

/**
 * Shows once the goal is reached. The image moderators post is drawn to match
 * it in lib/goalCardImage.ts, so change both together.
 */
export const GoalPostcard = ({
  card: { name, goal, date, postmark, members },
  ref,
  metalId,
  onSwitchMetal,
}: GoalPostcardProps) => (
  <section
    ref={ref}
    className="flex w-full max-w-[420px] animate-postcard gap-3 rounded-lg bg-(--surface) p-4 shadow-[0_6px_0_var(--rule)]"
  >
    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
      <h1 className="text-[26px] leading-[1.05] font-black tracking-tight">
        Goal achieved!
      </h1>
      <p className="text-sm leading-snug font-semibold">
        <span className="block font-extrabold wrap-anywhere">r/{name}</span>
        reached {goal} members on{' '}
        <span className="whitespace-nowrap">{date}</span>.
      </p>
      <p className="text-xs font-semibold text-(--muted)">
        Thank you for being here.
      </p>
    </div>
    <div className="relative flex w-25 shrink-0 flex-col items-end justify-between gap-8 border-l-2 border-(--rule)">
      <Stamp metalId={metalId} onSwitchMetal={onSwitchMetal} />
      <Postmark date={postmark} />
      <p className="w-full pl-3 text-xs font-semibold">
        <span className="block border-b-2 border-(--rule) pb-0.5">
          To: all of us
        </span>
        <span className="block border-b-2 border-(--rule) pt-1.5 pb-0.5 tabular-nums">
          {members} now
        </span>
      </p>
    </div>
  </section>
);
