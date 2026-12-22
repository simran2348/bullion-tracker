import {
  BUDDY_ARMS,
  BUDDY_BODY,
  BUDDY_EYES,
  BUDDY_EYE_SIZE,
  BUDDY_LEGS,
  BUDDY_MOUTHS,
  BUDDY_TOP,
} from '../lib/buddyShapes';
import type { Mood } from '../lib/trend';

export const BUDDY_WIDTH = 50;
export const BUDDY_HEIGHT = 46;

type IngotBuddyProps = {
  mood: Mood;
  /**
   * Draws him larger. Better than enlarging him with CSS, which some phones do
   * by stretching a small picture of him, and that blurs his outline.
   */
  scale?: number;
};

/** A small gold bar with feelings. Draws in the current metal's colours. */
export const IngotBuddy = ({ mood, scale = 1 }: IngotBuddyProps) => (
  <svg
    viewBox="0 0 60 55"
    width={BUDDY_WIDTH * scale}
    height={BUDDY_HEIGHT * scale}
    fill="none"
    stroke="var(--outline)"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="overflow-visible"
  >
    <path d={BUDDY_LEGS} stroke="var(--limb)" />
    <path d={BUDDY_ARMS[mood]} stroke="var(--limb)" />
    <path d={BUDDY_TOP} fill="var(--ingot-top)" />
    <path d={BUDDY_BODY} fill="var(--ingot)" />
    <g className="animate-blink" fill="var(--outline)" stroke="none">
      {BUDDY_EYES.map(({ cx, cy }) => (
        <ellipse key={cx} cx={cx} cy={cy} {...BUDDY_EYE_SIZE} />
      ))}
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
      d={BUDDY_MOUTHS[mood]}
      fill={mood === 'up' ? 'var(--outline)' : 'none'}
      strokeWidth="2.200"
    />
  </svg>
);
