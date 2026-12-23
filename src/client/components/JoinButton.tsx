import { navigateTo } from '@devvit/web/client';
import type { Community } from '../../shared/community';
import { useJoin } from '../hooks/useJoin';

const BASE =
  'flex h-11 w-full cursor-pointer items-center justify-center rounded-xl px-3 text-[15px] font-bold outline-offset-2 outline-(--ink) focus-visible:outline-2';
const STYLE = `${BASE} bg-(--ink) text-(--flood)`;

/**
 * Joins in one tap, or sends people to the subreddit if Reddit refuses. Once
 * they have joined, it opens the subreddit's top posts of the day instead.
 */
export const JoinButton = ({
  name,
  onCount,
  hasJoined,
}: {
  name: string;
  /** Gets the new member count after joining. */
  onCount: (community: Community) => void;
  /** The server remembers that this account joined, maybe on another device. */
  hasJoined: boolean;
}) => {
  const { status, join } = useJoin(onCount, hasJoined);
  if (status === 'joined') {
    return (
      <button
        type="button"
        onClick={() =>
          navigateTo(`https://www.reddit.com/r/${name}/top/?t=day`)
        }
        className={`${BASE} border-2 border-(--ink)`}
      >
        <span className="truncate">See top posts in r/{name}</span>
      </button>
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
