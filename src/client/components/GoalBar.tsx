import type { MetalId } from '../../shared/market';
import { useSize } from '../hooks/useSize';
import { formatCount } from '../lib/format';
import { METALS, nextMetalId } from '../lib/metals';
import { BUDDY_WIDTH, IngotBuddy } from './IngotBuddy';

/** The bar's border, and the line between its filled and empty parts. */
const LINE = 2.5;
/** The curve inside each rounded end: the bar's 12px corners, less the border. */
const INNER_RADIUS = 12 - LINE;

/** He is drawn half as large again on the bar. */
const BUDDY_SCALE = 1.5;
/** How close his middle comes to each end, so he stays on the bar. */
const BUDDY_MARGIN = 38;

type GoalBarProps = {
  members: number;
  goal: number;
  metalId: MetalId;
  onSwitchMetal: () => void;
};

/** Progress towards the goal, with the ingot walking along the top. */
export const GoalBar = ({
  members,
  goal,
  metalId,
  onSwitchMetal,
}: GoalBarProps) => {
  const percent = Math.min(100, (members / goal) * 100);
  const { ref: barRef, width } = useSize<HTMLDivElement>();
  const inside = width - LINE * 2;
  const fillEnd = (inside * percent) / 100;
  // A straight line in a rounded end gets cut short by the curve, and merges
  // into the border. So it shows only where it has its full height.
  const hasLine =
    width === 0 ||
    (fillEnd - LINE >= INNER_RADIUS && fillEnd <= inside - INNER_RADIUS);
  // Placed on a whole pixel, where his outline is sharpest.
  const buddyMiddle = Math.min(
    Math.max((width * percent) / 100, BUDDY_MARGIN),
    width - BUDDY_MARGIN
  );
  const buddyLeft = Math.round(buddyMiddle - (BUDDY_WIDTH * BUDDY_SCALE) / 2);
  return (
    <div className="w-full">
      <div className="relative h-18">
        {/* He waits until the bar is measured, so he never slides in from the side. */}
        {width > 0 && (
          <div
            style={{ left: buddyLeft }}
            className="absolute bottom-0 transition-[left] duration-700"
          >
            {/* Tapping him turns the post to the next metal, and he hops again. */}
            <button
              type="button"
              aria-label={`Change the colours to ${METALS[nextMetalId(metalId)].name.toLowerCase()}`}
              onClick={onSwitchMetal}
              className="block cursor-pointer rounded-lg outline-offset-2 outline-(--ink) focus-visible:outline-2"
            >
              <div key={metalId} className="animate-hop">
                <IngotBuddy mood="up" scale={BUDDY_SCALE} />
              </div>
            </button>
          </div>
        )}
      </div>
      <div
        ref={barRef}
        role="progressbar"
        aria-label="Members towards the goal"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(members, goal)}
        className="h-9 overflow-hidden rounded-xl border-[2.5px] border-(--ink) bg-(--surface)"
      >
        {percent > 0 && (
          <div
            style={{
              width: `${percent}%`,
              borderRightWidth: hasLine ? LINE : 0,
            }}
            // The highlight is an inset shadow, not a border, so the line keeps
            // its full width up to the top instead of being cut at an angle.
            className="h-full border-r-(--ink) bg-(--ingot) shadow-[inset_0_6px_0_var(--ingot-top)] transition-[width] duration-700"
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
