import type { Burst } from '../lib/confetti';

/** Confetti over the whole post. It ignores taps, so nothing is blocked. */
export const Confetti = ({ burst }: { burst: Burst }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
  >
    {burst.pieces.map((piece, index) => (
      <span
        key={index}
        ref={(element) => {
          const animation = element?.animate(piece.keyframes, piece.timing);
          return () => animation?.cancel();
        }}
        style={{
          left: burst.x,
          top: burst.y,
          width: piece.width,
          height: piece.isRound ? piece.width : piece.height,
          background: piece.colour,
        }}
        className={`absolute ${piece.isRound ? 'rounded-full' : 'rounded-[2px]'}`}
      />
    ))}
  </div>
);
