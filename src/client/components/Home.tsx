import { useState } from 'react';
import type { Community } from '../../shared/community';
import type { Market, MetalId } from '../../shared/market';
import { useCelebration } from '../hooks/useCelebration';
import { CONFETTI_MS, throwConfetti } from '../lib/confetti';
import type { Burst } from '../lib/confetti';
import { formatCount } from '../lib/format';
import { toGoalCardText } from '../lib/goalCardImage';
import { Celebration } from './Celebration';
import { Confetti } from './Confetti';
import { GoalBar } from './GoalBar';
import { JoinButton } from './JoinButton';
import { LiveClock } from './LiveClock';
import { RatesTicker } from './RatesTicker';
import { RollingNumber } from './RollingNumber';

const GoalProgress = ({
  community: { name, members, goal },
  metalId,
  onSwitchMetal,
  isEntering,
}: {
  community: Community;
  metalId: MetalId;
  onSwitchMetal: () => void;
  /** Rises into place after Yayy puts the goal card away. */
  isEntering: boolean;
}) => (
  <section
    className={`flex min-h-0 w-full flex-1 flex-col items-center justify-center text-center ${isEntering ? 'animate-rise' : ''}`}
  >
    <h1 className="text-sm font-bold wrap-anywhere">r/{name}</h1>
    <p className="text-[56px] leading-[1.05] font-black tracking-[-0.03em] tabular-nums wide:text-[64px]">
      <RollingNumber value={members} format={formatCount} />
    </p>
    <p className="pb-5 text-sm font-semibold text-(--muted)">
      of {formatCount(goal)} members
    </p>
    <GoalBar
      members={members}
      goal={goal}
      metalId={metalId}
      onSwitchMetal={onSwitchMetal}
    />
  </section>
);

type HomeProps = {
  community: Community;
  market: Market | null;
  metalId: MetalId;
  /** The subreddit's core metal first, for the ticker. */
  metalOrder: readonly MetalId[];
  /** Tapping the ingot moves the colours on to the next metal. */
  onSwitchMetal: () => void;
  onOpenRates: () => void;
  /** Shows a newer member count, such as straight after joining. */
  onCommunityChange: (community: Community) => void;
  /** The server remembers that this account joined, maybe on another device. */
  hasJoined: boolean;
};

/** The first thing people see: the member goal, with today's rates below. */
export const Home = ({
  community,
  market,
  metalId,
  metalOrder,
  onSwitchMetal,
  onOpenRates,
  onCommunityChange,
  hasJoined,
}: HomeProps) => {
  const { isCelebrating, finish } = useCelebration(community.reached);
  const isShowingCard = community.reached !== null && isCelebrating;
  const [hasSaidYay, setHasSaidYay] = useState(false);
  const [burst, setBurst] = useState<Burst | null>(null);

  const yay = (x: number, y: number) => {
    finish();
    setHasSaidYay(true);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setBurst(throwConfetti(x, y));
    setTimeout(() => setBurst(null), CONFETTI_MS);
  };

  return (
    <main
      data-metal={metalId}
      className="flex h-dvh flex-col items-center bg-(--flood) font-sans text-(--ink) transition-colors duration-300"
    >
      <LiveClock hidesWhenShort={isShowingCard} />
      {/* With the clock's row, 600px tall at most, as before. */}
      <div className="flex max-h-[572px] min-h-0 w-full max-w-[460px] flex-1 flex-col gap-3 p-4 pt-3">
        {community.reached && isShowingCard ? (
          <Celebration
            card={toGoalCardText(community, community.reached)}
            isPosted={community.reached.isPosted}
            postUrl={community.reached.postUrl}
            metalId={metalId}
            onSwitchMetal={onSwitchMetal}
            onYay={yay}
          />
        ) : (
          <GoalProgress
            community={community}
            metalId={metalId}
            onSwitchMetal={onSwitchMetal}
            isEntering={hasSaidYay}
          />
        )}
        <JoinButton
          name={community.name}
          onCount={onCommunityChange}
          hasJoined={hasJoined}
        />
        <RatesTicker
          market={market}
          metalOrder={metalOrder}
          onOpen={onOpenRates}
        />
      </div>
      {burst && <Confetti burst={burst} />}
    </main>
  );
};
