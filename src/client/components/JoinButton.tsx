import { navigateTo } from '@devvit/web/client';
import type { Community } from '../../shared/community';
import { useJoin } from '../hooks/useJoin';

const STYLE =
  'flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-(--ink) px-3 text-[15px] font-bold text-(--flood) outline-offset-2 outline-(--ink) focus-visible:outline-2';

/** Joins in one tap, or sends people to the subreddit if Reddit refuses. */
export const JoinButton = ({
  name,
  onCount,
}: {
  name: string;
  /** Gets the new member count after joining. */
  onCount: (community: Community) => void;
}) => {
  const { status, join } = useJoin(onCount);
  if (status === 'joined') {
    return (
      <p
        role="status"
        className="flex h-11 items-center justify-center rounded-xl border-2 border-(--ink) text-[15px] font-bold"
      >
        You’re in. Welcome!
      </p>
    );
  }
  if (status === 'failed') {
    return (
      <div>
        <p role="status" className="pb-1 text-center text-xs font-semibold">
          Reddit didn’t let us join for you.
        </p>
        <button
          type="button"
          onClick={() => navigateTo(`https://www.reddit.com/r/${name}/`)}
          className={STYLE}
        >
          <span className="truncate">Open r/{name} to join</span>
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={join}
      aria-busy={status === 'joining'}
      className={STYLE}
    >
      <span className="truncate">
        {status === 'joining' ? 'Joining…' : `Join r/${name}`}
      </span>
    </button>
  );
};
