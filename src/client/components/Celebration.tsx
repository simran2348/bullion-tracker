import { useRef } from 'react';
import type { MouseEvent, RefObject } from 'react';
import { navigateTo } from '@devvit/web/client';
import type { GoalCardPosted, Viewer } from '../../shared/community';
import type { MetalId } from '../../shared/market';
import { usePostCard } from '../hooks/usePostCard';
import { useServerData } from '../hooks/useServerData';
import type { GoalCardText } from '../lib/goalCardImage';
import { GoalPostcard } from './GoalPostcard';

const BUTTON =
  'flex cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold outline-offset-2 outline-(--ink) focus-visible:outline-2';

/**
 * Once the card is posted: opens the post, or the subreddit's newest posts
 * while Reddit is still creating it.
 */
const PostedButton = ({ url, isReady }: GoalCardPosted) => {
  const action = isReady ? 'View post' : 'See new posts';
  return (
    <button
      type="button"
      onClick={() => navigateTo(url)}
      aria-label={`Posted. ${action}`}
      className={`${BUTTON} h-14 shrink-0 flex-col gap-0.5 border-2 border-(--ink) px-5`}
    >
      <span className="text-xs leading-4 font-semibold text-(--muted)">
        <span aria-hidden="true">✓ </span>Posted
      </span>
      <span className="leading-5">{action}</span>
    </button>
  );
};

/**
 * Post until any moderator has posted the card, then Posted with a link to it,
 * for every moderator.
 */
const PostButton = ({
  card,
  cardRef,
  isPosted,
  postUrl,
}: {
  card: GoalCardText;
  cardRef: RefObject<HTMLElement | null>;
  isPosted: boolean;
  postUrl: string | null;
}) => {
  const { state, post } = usePostCard(card, cardRef);
  if (postUrl) return <PostedButton url={postUrl} isReady />;
  if (state.status === 'posted') {
    return <PostedButton url={state.url} isReady={state.isReady} />;
  }
  if (isPosted) {
    return (
      <PostedButton
        url={`https://www.reddit.com/r/${card.name}/new/`}
        isReady={false}
      />
    );
  }
  // Another moderator is posting it. Posted shows once their post is saved.
  if (state.status === 'taken') return null;
  return (
    <button
      type="button"
      onClick={() => void post()}
      aria-busy={state.status === 'posting'}
      className={`${BUTTON} h-11 shrink-0 border-2 border-(--ink) px-5`}
    >
      {state.status === 'posting' ? 'Posting…' : 'Post'}
    </button>
  );
};

type CelebrationProps = {
  card: GoalCardText;
  /** A moderator has already posted the card, so nobody gets Post. */
  isPosted: boolean;
  /** The posted card, once Reddit has given a link to it. */
  postUrl: string | null;
  metalId: MetalId;
  onSwitchMetal: () => void;
  /** Gets where Yayy was tapped, for the confetti to fly from. */
  onYay: (x: number, y: number) => void;
};

/**
 * The goal card with Yayy, which puts it away. Moderators also get Post, to
 * share the card in the subreddit as an image, until one of them has.
 */
export const Celebration = ({
  card,
  isPosted,
  postUrl,
  metalId,
  onSwitchMetal,
  onYay,
}: CelebrationProps) => {
  const cardRef = useRef<HTMLElement>(null);
  const viewer = useServerData<Viewer>('/api/viewer');

  const yay = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onYay(box.left + box.width / 2, box.top + box.height / 2);
  };

  return (
    <section className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-4">
      <GoalPostcard
        ref={cardRef}
        card={card}
        metalId={metalId}
        onSwitchMetal={onSwitchMetal}
      />
      <div className="flex w-full max-w-[420px] gap-2">
        <button
          type="button"
          onClick={yay}
          className={`${BUTTON} min-h-11 flex-1 gap-1.5 bg-(--up) text-white`}
        >
          Yayy! <span aria-hidden="true">🎉</span>
        </button>
        {viewer.data?.isModerator && (
          <PostButton
            card={card}
            cardRef={cardRef}
            isPosted={isPosted}
            postUrl={postUrl}
          />
        )}
      </div>
    </section>
  );
};
