import { context, reddit, redis } from '@devvit/web/server';
import type { Community } from '../../shared/community';

/** A hash of members, goal and reachedAt. There is one goal per subreddit. */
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

/**
 * Saves the latest member count, and the moment it first reaches the goal.
 * Later dips below the goal do not undo that.
 */
export const refreshCommunity = async (): Promise<Community> => {
  const [subreddit, saved] = await Promise.all([
    reddit.getCurrentSubreddit(),
    redis.hGetAll(KEY),
  ]);
  const members = subreddit.numberOfSubscribers;
  const goal = Number(saved.goal ?? suggestGoal(members));
  const isNewlyReached = !saved.reachedAt && members >= goal;
  const reachedAt = isNewlyReached
    ? String(Math.floor(Date.now() / 1000))
    : saved.reachedAt;
  await redis.hSet(KEY, {
    members: String(members),
    goal: String(goal),
    ...(reachedAt && { reachedAt }),
  });
  return {
    name: subreddit.name,
    members,
    goal,
    reachedAt: reachedAt ? Number(reachedAt) : null,
  };
};

/** The last saved count. Only a brand new install has to ask Reddit for it. */
export const getCommunity = async (): Promise<Community> => {
  const { members, goal, reachedAt } = await redis.hGetAll(KEY);
  if (!members || !goal) return refreshCommunity();
  return {
    name: context.subredditName,
    members: Number(members),
    goal: Number(goal),
    reachedAt: reachedAt ? Number(reachedAt) : null,
  };
};

/** Starts over with a new goal, which clears the old celebration. */
export const setGoal = async (goal: number) => {
  await redis.hDel(KEY, ['reachedAt']);
  await redis.hSet(KEY, { goal: String(goal) });
};
