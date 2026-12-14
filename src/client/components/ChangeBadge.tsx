import { formatPercent } from '../lib/format';
import type { Mood } from '../lib/trend';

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

export const ChangeBadge = ({
  percent,
  mood,
}: {
  percent: number;
  mood: Mood;
}) => {
  const { className, label } = MOOD_STYLE[mood];
  return (
    <span
      className={`flex h-5.5 items-center gap-1 rounded-full pr-2.5 pl-2 text-xs font-bold text-white ${className}`}
    >
      <VoteArrow mood={mood} />
      <span className="sr-only">{label}</span>
      {formatPercent(percent)}
    </span>
  );
};
