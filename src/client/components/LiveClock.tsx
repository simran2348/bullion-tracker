import { useEffect, useState } from 'react';
import { formatClockDay, formatClockTime } from '../lib/format';

const SECOND_MS = 1000;

type LiveClockProps = {
  /** Steps aside on very short screens, where the goal card needs the room. */
  hidesWhenShort: boolean;
};

/**
 * Today's date and the time in India, ticking over on each new second. It sits
 * in the post's top left corner, however wide the post is.
 */
export const LiveClock = ({ hidesWhenShort }: LiveClockProps) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let timer = 0;
    // Waits for the start of the next second each time, so it never drifts.
    const tick = () => {
      const current = Date.now();
      setNow(current);
      timer = window.setTimeout(tick, SECOND_MS - (current % SECOND_MS));
    };
    timer = window.setTimeout(tick, SECOND_MS - (Date.now() % SECOND_MS));
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <header
      className={`${hidesWhenShort ? '[@media(max-height:480px)]:hidden' : ''} w-full shrink-0 px-4 pt-4`}
    >
      <time
        dateTime={new Date(now).toISOString()}
        className="block text-xs leading-4 font-semibold whitespace-nowrap text-(--muted) tabular-nums"
      >
        {formatClockDay(now)} ·{' '}
        <span className="font-bold text-(--ink)">{formatClockTime(now)}</span>{' '}
        IST
      </time>
    </header>
  );
};
