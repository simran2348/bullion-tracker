import { useRef } from 'react';
import type { MouseEvent, RefObject } from 'react';
import type { Viewer } from '../../shared/community';
import type { MetalId } from '../../shared/market';
import { usePostCard } from '../hooks/usePostCard';
import { useServerData } from '../hooks/useServerData';
import type { GoalCardText } from '../lib/goalCardImage';
import { GoalPostcard } from './GoalPostcard';

const BUTTON =
  'flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[15px] font-bold outline-offset-2 outline-(--ink) focus-visible:outline-2';

const PostButton = ({
  card,
  cardRef,
}: {
  card: GoalCardText;
  cardRef: RefObject<HTMLElement | null>;
}) => {
  const { status, label, post } = usePostCard(card, cardRef);
  return (
    <button
      type="button"
      onClick={() => void post()}
      aria-busy={status === 'posting'}
      className={`${BUTTON} shrink-0 border-2 border-(--ink) px-5`}
    >
      {label}
    </button>
  );
};

type CelebrationProps = {
  card: GoalCardText;
  metalId: MetalId;
  onSwitchMetal: () => void;
  /** Gets where Yayy was tapped, for the confetti to fly from. */
  onYay: (x: number, y: number) => void;
};

/**
 * The goal card with Yayy, which puts it away. Moderators also get Post, to
 * share the card in the subreddit as an image.
 */
export const Celebration = ({
  card,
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
          className={`${BUTTON} flex-1 bg-(--up) text-white`}
        >
          Yayy! <span aria-hidden="true">🎉</span>
        </button>
        {viewer.data?.isModerator && (
          <PostButton card={card} cardRef={cardRef} />
        )}
      </div>
    </section>
  );
};
