import type { Mood } from './trend';

/**
 * The ingot's outline, in a 60 by 55 box. The SVG mascot and the goal card
 * image are both drawn from these, so they always match.
 */
export const BUDDY_LEGS = 'M22 44v8h-4M38 44v8h4';
export const BUDDY_TOP = 'M17 9h26l7 8H10Z';
export const BUDDY_BODY = 'M10 17h40l5 27H5Z';
export const BUDDY_EYES = [
  { cx: 22, cy: 25.5 },
  { cx: 38, cy: 25.5 },
];
export const BUDDY_EYE_SIZE = { rx: 2.8, ry: 3.6 };

export const BUDDY_ARMS: Record<Mood, string> = {
  up: 'M9 24C4 20 3 14 5 9M51 24c5-4 6-10 4-15',
  down: 'M8 28c-5 3-6 8-5 13M52 28c5 3 6 8 5 13',
  flat: 'M8 28c-4 0-6 3-5 7M52 28c4 0 6 3 5 7',
};

export const BUDDY_MOUTHS: Record<Mood, string> = {
  up: 'M24 31h12c0 5-2.600 7.500-6 7.500S24 36 24 31Z',
  down: 'M24.500 37c1.600-3.600 9.400-3.600 11 0',
  flat: 'M25 34.500h10',
};

/** The wavy cancellation lines of the postmark, in a 120 by 64 box. */
export const POSTMARK_WAVES =
  'M64 20q7-5 14 0t14 0 14 0 14 0M64 32q7-5 14 0t14 0 14 0 14 0M64 44q7-5 14 0t14 0 14 0 14 0';
