import type { MetalId } from '../../shared/market';
import { IngotBuddy } from './IngotBuddy';

type LoadScreenProps = {
  metalId: MetalId;
  /** What is loading, such as "the rates". */
  what: string;
  hasFailed: boolean;
  onRetry: () => void;
  /** The other page, which may well still work. */
  other: { label: string; onOpen: () => void };
};

export const LoadScreen = ({
  metalId,
  what,
  hasFailed,
  onRetry,
  other,
}: LoadScreenProps) => (
  <main
    data-metal={metalId}
    className="flex h-dvh flex-col items-center justify-center gap-3 bg-(--flood) p-4 font-sans text-sm font-bold text-(--ink)"
  >
    <IngotBuddy mood={hasFailed ? 'down' : 'flat'} />
    <p role="status">
      {hasFailed ? `Couldn’t load ${what}.` : `Getting ${what}…`}
    </p>
    {hasFailed && (
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="h-9 cursor-pointer rounded-xl bg-(--ink) px-4 text-(--flood) outline-offset-2 outline-(--ink) focus-visible:outline-2"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={other.onOpen}
          className="h-9 cursor-pointer rounded-xl bg-(--rule) px-4 outline-offset-2 outline-(--ink) focus-visible:outline-2"
        >
          {other.label}
        </button>
      </div>
    )}
  </main>
);
