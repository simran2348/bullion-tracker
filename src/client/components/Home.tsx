import type { Community } from '../../shared/community';
import type { Market } from '../../shared/market';
import { formatCount } from '../lib/format';
import { GoalBar } from './GoalBar';
import { GoalPostcard } from './GoalPostcard';
import { JoinButton } from './JoinButton';
import { RatesTeaser } from './RatesTeaser';

const GoalProgress = ({
  community: { name, members, goal },
}: {
  community: Community;
}) => (
  <section className="flex min-h-0 w-full flex-1 flex-col items-center justify-center text-center">
    <h1 className="text-sm font-bold wrap-anywhere">r/{name}</h1>
    <p className="text-[56px] leading-[1.05] font-black tracking-[-0.03em] wide:text-[64px]">
      {formatCount(members)}
    </p>
    <p className="pb-5 text-sm font-semibold text-(--muted)">
      of {formatCount(goal)} members
    </p>
    <GoalBar members={members} goal={goal} />
  </section>
);

type HomeProps = {
  community: Community;
  market: Market | null;
  onOpenRates: () => void;
};

/** The first thing people see: the member goal, with the rates one tap away. */
export const Home = ({ community, market, onOpenRates }: HomeProps) => (
  <main
    data-metal="gold"
    className="flex h-dvh justify-center bg-(--flood) font-sans text-(--ink)"
  >
    <div className="flex max-h-[600px] w-full max-w-[460px] flex-col gap-3 p-4">
      {community.reachedAt === null ? (
        <GoalProgress community={community} />
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <GoalPostcard community={community} reachedAt={community.reachedAt} />
        </div>
      )}
      <JoinButton name={community.name} />
      <RatesTeaser market={market} onOpen={onOpenRates} />
    </div>
  </main>
);
