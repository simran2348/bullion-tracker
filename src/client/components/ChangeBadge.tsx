import { formatPercent } from '../lib/format';
import type { Mood } from '../lib/trend';

const MOOD_STYLE: Record<Mood, { pill: string; ink: string; label: string }> = {
  up: { pill: 'bg-(--up)', ink: 'text-(--up-ink)', label: 'Up' },
  down: { pill: 'bg-(--down)', ink: 'text-(--down-ink)', label: 'Down' },
  flat: { pill: 'bg-(--flat)', ink: 'text-(--flat-ink)', label: 'Flat at' },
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

type ChangeBadgeProps = {
  percent: number;
  mood: Mood;
  /** Coloured text with no pill behind it, for tight spots like the ticker. */
  isPlain?: boolean;
};

export const ChangeBadge = ({
  percent,
  mood,
  isPlain = false,
}: ChangeBadgeProps) => {
  const { pill, ink, label } = MOOD_STYLE[mood];
  return (
    <span
      className={`flex h-5.5 items-center gap-1 text-xs font-bold ${isPlain ? ink : `rounded-full pr-2.5 pl-2 text-white ${pill}`}`}
    >
      <VoteArrow mood={mood} />
      <span className="sr-only">{label}</span>
      {formatPercent(percent)}
    </span>
  );
};
