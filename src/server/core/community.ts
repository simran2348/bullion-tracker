import { context, reddit, redis } from '@devvit/web/server';
import type { Community, Milestone } from '../../shared/community';

/**
 * A hash of members, goal, step, reachedGoal and reachedAt. There is one goal
 * per subreddit, and one latest milestone. Step is the interval moderators
 * chose between goals, if any.
 */
const KEY = 'community';

const FIRST_GOAL = 10;
const ROUND_STEPS = [1.5, 2, 2.5, 3, 4, 5, 7.5, 10];

/** The next round number to aim for, such as 15,000 from 12,345. */
export const suggestGoal = (members: number) => {
  if (members < FIRST_GOAL) return FIRST_GOAL;
  const power = 10 ** Math.floor(Math.log10(members));
  const step = ROUND_STEPS.find((multiple) => multiple * power > members) ?? 10;
  return step * power;
};

const toMilestone = (saved: Record<string, string>): Milestone | null =>
  saved.reachedGoal && saved.reachedAt
    ? { goal: Number(saved.reachedGoal), reachedAt: Number(saved.reachedAt) }
    : null;

/**
 * What to aim for once a goal is reached: the goal plus the moderators'
 * interval, or else the next round number. If the count jumped past several
 * steps at once, it skips to the first one still ahead.
 */
export const goalAfter = (
  reachedGoal: number,
  members: number,
  step: number
) => {
  if (!step) return suggestGoal(members);
  const steps = Math.max(1, Math.floor((members - reachedGoal) / step) + 1);
  return reachedGoal + steps * step;
};

/**
 * Saves the latest member count. When it reaches the goal, that becomes the
 * latest milestone and the next goal takes over straight away.
 */
export const refreshCommunity = async (): Promise<Community> => {
  const [subreddit, saved] = await Promise.all([
    reddit.getCurrentSubreddit(),
    redis.hGetAll(KEY),
  ]);
  const members = subreddit.numberOfSubscribers;
  const target = Number(saved.goal ?? suggestGoal(members));
  const isReached = members >= target;
  const reached = isReached
    ? { goal: target, reachedAt: Math.floor(Date.now() / 1000) }
    : toMilestone(saved);
  const goal = isReached
    ? goalAfter(target, members, Number(saved.step ?? 0))
    : target;
  await redis.hSet(KEY, {
    members: String(members),
    goal: String(goal),
    ...(reached && {
      reachedGoal: String(reached.goal),
      reachedAt: String(reached.reachedAt),
    }),
  });
  return { name: subreddit.name, members, goal, reached };
};

/** The last saved count. Only a brand new install has to ask Reddit for it. */
export const getCommunity = async (): Promise<Community> => {
  const saved = await redis.hGetAll(KEY);
  if (!saved.members || !saved.goal) return refreshCommunity();
  return {
    name: context.subredditName,
    members: Number(saved.members),
    goal: Number(saved.goal),
    reached: toMilestone(saved),
  };
};

/** The interval between goals, or null if the app picks round numbers. */
export const getGoalStep = async () => {
  const step = await redis.hGet(KEY, 'step');
  return step ? Number(step) : null;
};

/**
 * Changes the goal being worked towards, and the interval to the ones after
 * it. The last milestone stays.
 */
export const setGoal = async (goal: number, step: number | null) => {
  await redis.hSet(KEY, {
    goal: String(goal),
    ...(step && { step: String(step) }),
  });
  if (!step) await redis.hDel(KEY, ['step']);
};
