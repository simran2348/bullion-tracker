import type { Mood } from '../lib/trend';

export const BUDDY_WIDTH = 50;
export const BUDDY_HEIGHT = 46;

const ARMS: Record<Mood, string> = {
  up: 'M9 24C4 20 3 14 5 9M51 24c5-4 6-10 4-15',
  down: 'M8 28c-5 3-6 8-5 13M52 28c5 3 6 8 5 13',
  flat: 'M8 28c-4 0-6 3-5 7M52 28c4 0 6 3 5 7',
};

const MOUTHS: Record<Mood, string> = {
  up: 'M24 31h12c0 5-2.600 7.500-6 7.500S24 36 24 31Z',
  down: 'M24.500 37c1.600-3.600 9.400-3.600 11 0',
  flat: 'M25 34.500h10',
};

/** A small gold bar with feelings. Draws in the current metal's colours. */
export const IngotBuddy = ({ mood }: { mood: Mood }) => (
  <svg
    viewBox="0 0 60 55"
    width={BUDDY_WIDTH}
    height={BUDDY_HEIGHT}
    fill="none"
    stroke="var(--outline)"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="overflow-visible"
  >
    <path d="M22 44v8h-4M38 44v8h4" stroke="var(--limb)" />
    <path d={ARMS[mood]} stroke="var(--limb)" />
    <path d="M17 9h26l7 8H10Z" fill="var(--ingot-top)" />
    <path d="M10 17h40l5 27H5Z" fill="var(--ingot)" />
    <g className="animate-blink" fill="var(--outline)" stroke="none">
      <ellipse cx="22" cy="25.500" rx="2.800" ry="3.600" />
      <ellipse cx="38" cy="25.500" rx="2.800" ry="3.600" />
    </g>
    {mood === 'down' && (
      <>
        <path d="m17 20 6-2M43 20l-6-2" strokeWidth="2.200" />
        <path
          d="M47.500 20c2 3 3 4.400 3 6a3 3 0 0 1-6 0c0-1.600 1-3 3-6Z"
          fill="#8fd3ff"
          strokeWidth="1.600"
        />
      </>
    )}
    <path
      d={MOUTHS[mood]}
      fill={mood === 'up' ? 'var(--outline)' : 'none'}
      strokeWidth="2.200"
    />
  </svg>
);
