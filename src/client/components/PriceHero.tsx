import { formatPercent } from '../lib/format';
import type { Mood } from '../lib/trend';

type PriceHeroProps = {
  title: string;
  status: string;
  /** The headline number, already formatted. */
  value: string;
  change: { percent: number; mood: Mood };
  detail: string;
};

const MOOD_STYLE: Record<Mood, { className: string; label: string }> = {
  up: { className: 'bg-(--up)', label: 'Up' },
  down: { className: 'bg-(--down)', label: 'Down' },
  flat: { className: 'bg-(--flat)', label: 'Flat at' },
};

/** Reddit's vote arrow. It points down for a fall and lies flat for neither. */
const VoteArrow = ({ mood }: { mood: Mood }) => (
  <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
    {mood === 'flat' ? (
      <rect x="2" y="6.5" width="12" height="3" rx="1.5" fill="currentColor" />
    ) : (
      <path
        d="M8 1.2 14.4 8H10.9v5.6c0 .7-.5 1.2-1.2 1.2H6.3c-.7 0-1.2-.5-1.2-1.2V8H1.6Z"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
        transform={mood === 'down' ? 'rotate(180 8 8)' : undefined}
      />
    )}
  </svg>
);

export const PriceHero = ({
  title,
  status,
  value,
  change,
  detail,
}: PriceHeroProps) => {
  const mood = MOOD_STYLE[change.mood];
  return (
    <section>
      <div className="flex items-baseline justify-between gap-2 text-xs font-semibold text-(--muted) wide:text-[13px]">
        <h1>{title}</h1>
        <span>{status}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[30px] leading-[1.2] font-black tracking-[-0.03em] wide:text-[34px]">
          {value}
        </p>
        <div className="flex flex-col items-end gap-0.5 text-[11px] font-semibold wide:text-xs">
          <p
            className={`flex h-5.5 items-center gap-1 rounded-full pr-2.5 pl-2 text-xs font-bold text-white ${mood.className}`}
          >
            <VoteArrow mood={change.mood} />
            <span className="sr-only">{mood.label}</span>
            {formatPercent(change.percent)}
          </p>
          <p className="whitespace-nowrap">{detail}</p>
        </div>
      </div>
    </section>
  );
};
