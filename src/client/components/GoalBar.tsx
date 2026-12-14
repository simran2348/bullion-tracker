import { formatCount } from '../lib/format';
import { IngotBuddy } from './IngotBuddy';

type GoalBarProps = {
  members: number;
  goal: number;
};

/** Progress towards the goal, with the ingot walking along the top. */
export const GoalBar = ({ members, goal }: GoalBarProps) => {
  const percent = Math.min(100, (members / goal) * 100);
  return (
    <div className="w-full">
      <div className="relative h-18">
        <div
          // Half his width is 38px, which keeps him on the bar at both ends.
          style={{ left: `clamp(38px, ${percent}%, 100% - 38px)` }}
          className="absolute bottom-0 -translate-x-1/2 transition-[left] duration-700"
        >
          <div className="origin-bottom scale-150">
            <div className="animate-hop">
              <IngotBuddy mood="up" />
            </div>
          </div>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Members towards the goal"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(members, goal)}
        className="h-9 overflow-hidden rounded-xl border-[2.5px] border-(--ink) bg-(--surface)"
      >
        {percent > 0 && (
          <div
            style={{ width: `${percent}%` }}
            className="h-full border-t-6 border-r-[2.5px] border-t-(--ingot-top) border-r-(--ink) bg-(--ingot) transition-[width] duration-700"
          />
        )}
      </div>
      <p className="flex justify-between gap-2 pt-1.5 text-sm font-bold">
        {/* Rounded down, so it never says 100% too early. */}
        <span>{Math.floor(percent)}% there</span>
        <span>{formatCount(Math.max(0, goal - members))} to go</span>
      </p>
    </div>
  );
};
