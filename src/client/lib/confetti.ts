export type Piece = {
  colour: string;
  width: number;
  height: number;
  isRound: boolean;
  keyframes: Keyframe[];
  timing: KeyframeAnimationOptions;
};

export type Burst = {
  /** Where the pieces fly from, in viewport pixels. */
  x: number;
  y: number;
  pieces: Piece[];
};

/** How long a burst lasts, including the slowest piece. */
export const CONFETTI_MS = 2200;

const PIECE_COUNT = 72;
/** The three metals, the vote colours, and the current metal's own shades. */
const COLOURS = [
  'var(--ingot)',
  'var(--ingot-top)',
  'var(--up)',
  'var(--down)',
  '#ffc42e',
  '#b5cce4',
  '#9edccb',
  '#ffffff',
];

/**
 * Random throws for one burst: up and out from the point, then falling off the
 * bottom of the post. Made when Yayy is tapped, never while rendering.
 */
export const throwConfetti = (x: number, y: number): Burst => ({
  x,
  y,
  pieces: Array.from({ length: PIECE_COUNT }, (_, index) => {
    const drift = (Math.random() - 0.5) * innerWidth * 0.9;
    const rise = 90 + Math.random() * innerHeight * 0.45;
    const fall = innerHeight - y + 40;
    const spin = (Math.random() - 0.5) * 1440;
    return {
      colour: COLOURS[index % COLOURS.length] ?? '#ffc42e',
      width: 6 + Math.random() * 5,
      height: 8 + Math.random() * 8,
      isRound: index % 4 === 0,
      keyframes: [
        {
          transform: 'translate(-50%, -50%) rotate(0deg)',
          easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)',
        },
        {
          transform: `translate(calc(-50% + ${drift * 0.6}px), calc(-50% - ${rise}px)) rotate(${spin * 0.4}deg)`,
          offset: 0.3,
          easing: 'cubic-bezier(0.5, 0, 1, 1)',
        },
        {
          transform: `translate(calc(-50% + ${drift}px), ${fall}px) rotate(${spin}deg)`,
        },
      ],
      timing: {
        duration: 1500 + Math.random() * 500,
        delay: Math.random() * 150,
        fill: 'both',
      },
    };
  }),
});
