import { useState } from 'react';

type RollingNumberProps = {
  value: number;
  format: (value: number) => string;
};

type Roll = {
  value: number;
  text: string;
  /** What was showing before the latest change. */
  previous: string;
  isUp: boolean;
  /** Counts changes, so each one restarts the animation. */
  count: number;
};

/**
 * Counts like an odometer: when the value changes, each changed digit rolls
 * out and its new digit rolls in, all at once. Going up, the new digit comes
 * from below; going down, from above. Unchanged digits stay still.
 */
export const RollingNumber = ({ value, format }: RollingNumberProps) => {
  const [roll, setRoll] = useState<Roll>(() => {
    const text = format(value);
    return { value, text, previous: text, isUp: true, count: 0 };
  });
  // Remembers the last value while rendering, as React suggests, so the very
  // first render does not roll.
  if (roll.value !== value) {
    setRoll({
      value,
      text: format(value),
      previous: roll.text,
      isUp: value > roll.value,
      count: roll.count + 1,
    });
  }

  const chars = [...roll.text];
  // Line the digits up from the right, where the ones are.
  const shift = roll.text.length - roll.previous.length;
  const [inClass, outClass] = roll.isUp
    ? ['animate-roll-in-up', 'animate-roll-out-up']
    : ['animate-roll-in-down', 'animate-roll-out-down'];

  return (
    <>
      <span className="sr-only">{roll.text}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((char, index) => {
          const place = chars.length - index;
          const old = roll.previous[index - shift] ?? '';
          if (old === char) return <span key={place}>{char}</span>;
          return (
            <span
              key={`${place}-${roll.count}`}
              className="relative overflow-y-clip"
            >
              <span className={`block ${inClass}`}>{char}</span>
              <span className={`absolute inset-0 ${outClass}`}>{old}</span>
            </span>
          );
        })}
      </span>
    </>
  );
};
