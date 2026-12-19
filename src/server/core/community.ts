import { context, reddit, redis } from '@devvit/web/server';
import type { Community, Milestone } from '../../shared/community';

/** Which moderator post of the goal card is under way, per milestone. */
const CARD_KEY = 'goal-card';
/** A claim older than this is from a post that never finished. */
const CARD_CLAIM_SECONDS = 2 * 60;
/** How long to look for a card that Reddit was still creating when posted. */
const CARD_SEARCH_SECONDS = 60 * 60;
/** How many of the subreddit's newest posts to look through for it. */
const CARD_SEARCH_POSTS = 50;

/**
 * A hash of members, goal, step, reachedGoal, reachedAt, joinedCount,
 * joinedUntil, postedFor, postedUrl and the search fields. There is one goal
 * per subreddit, and one latest milestone. Step is the interval moderators
 * chose between goals, if any. The joined fields hold the count after joins
 * through the app, until Reddit's count catches up. postedFor is the reachedAt
 * of the milestone whose card was posted, and postedUrl the link to that post.
 * While Reddit is still creating it, searchTitle, searchImage and searchUntil
 * describe the post to look for.
 */
const KEY = 'community';

/** How long a join through the app can lift the count above Reddit's own. */
const JOIN_GRACE_SECONDS = 5 * 60;

const nowSeconds = () => Math.floor(Date.now() / 1000);

/** The count after recent joins through the app, or 0 once they have expired. */
const joinedCount = (saved: Record<string, string>) =>
  Number(saved.joinedUntil ?? 0) > nowSeconds()
    ? Number(saved.joinedCount ?? 0)
    : 0;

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
    ? {
        goal: Number(saved.reachedGoal),
        reachedAt: Number(saved.reachedAt),
        isPosted: saved.postedFor === saved.reachedAt,
        postUrl:
          saved.postedFor === saved.reachedAt && saved.postedUrl
            ? saved.postedUrl
            : null,
      }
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
 *
 * Recent joins through the app can show a higher count for a few minutes, as
 * Reddit is slow to count them. Only Reddit's own count completes a goal, so a
 * member tapping Join again can never complete one early.
 */
const refresh = async () => {
  const [subreddit, saved] = await Promise.all([
    reddit.getCurrentSubreddit(),
    redis.hGetAll(KEY),
  ]);
  const counted = subreddit.numberOfSubscribers;
  const members = Math.max(counted, joinedCount(saved));
  const target = Number(saved.goal ?? suggestGoal(counted));
  const isReached = counted >= target;
  const reached = isReached
    ? { goal: target, reachedAt: nowSeconds(), isPosted: false, postUrl: null }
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
  const community: Community = { name: subreddit.name, members, goal, reached };
  return { community, counted };
};

export const refreshCommunity = async () => (await refresh()).community;

/** Reddit's member count right now. */
export const countMembers = async () =>
  (await reddit.getCurrentSubreddit()).numberOfSubscribers;

/**
 * After someone joins through the app: checks the goal against Reddit's count
 * straight away, and shows them counted even if Reddit has not caught up yet.
 * countBefore is Reddit's count from just before the join.
 */
export const recordJoin = async (countBefore: number): Promise<Community> => {
  const { community, counted } = await refresh();
  // Reddit already counts them, or counted someone else in the meantime.
  if (counted > countBefore) return community;
  const members = Math.max(countBefore, community.members) + 1;
  await redis.hSet(KEY, {
    members: String(members),
    joinedCount: String(members),
    joinedUntil: String(nowSeconds() + JOIN_GRACE_SECONDS),
  });
  return { ...community, members };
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

export type CardClaim = 'claimed' | 'posting' | 'posted';

/**
 * Lets one moderator at a time post the card for a milestone, and only until
 * it is posted. Two moderators tapping Post together get one post.
 */
export const claimCardPost = async ({
  reachedAt,
  isPosted,
}: Milestone): Promise<CardClaim> => {
  if (isPosted) return 'posted';
  const field = String(reachedAt);
  const claim = `posting:${nowSeconds()}`;
  if (await redis.hSetNX(CARD_KEY, field, claim)) return 'claimed';
  const current = await redis.hGet(CARD_KEY, field);
  if (current === 'posted') return 'posted';
  const startedAt = Number(current?.split(':')[1] ?? 0);
  if (nowSeconds() - startedAt < CARD_CLAIM_SECONDS) return 'posting';
  await redis.hSet(CARD_KEY, { [field]: claim });
  return 'claimed';
};

const SEARCH_FIELDS = ['searchTitle', 'searchImage', 'searchUntil'];

/** The card a moderator just posted. url is null while Reddit creates it. */
export type PostedCard = { url: string | null; title: string; image: string };

/**
 * Marks the card posted, so no moderator sees Post for it again, and keeps the
 * link for them. Without a link yet, findPostedCard looks for the post.
 */
export const finishCardPost = async (
  { reachedAt }: Milestone,
  { url, title, image }: PostedCard
) => {
  await redis.hSet(CARD_KEY, { [String(reachedAt)]: 'posted' });
  if (url) {
    await redis.hSet(KEY, { postedFor: String(reachedAt), postedUrl: url });
    await redis.hDel(KEY, SEARCH_FIELDS);
    return;
  }
  await redis.hSet(KEY, {
    postedFor: String(reachedAt),
    searchTitle: title,
    searchImage: image,
    searchUntil: String(nowSeconds() + CARD_SEARCH_SECONDS),
  });
  // A link from an earlier milestone's card must not stand in for this one.
  await redis.hDel(KEY, ['postedUrl']);
};

/**
 * Runs every minute. Finds the card that Reddit was still creating when it was
 * posted, among the subreddit's newest posts, and keeps its link. Gives up
 * after an hour, and moderators can still open the subreddit's newest posts.
 */
export const findPostedCard = async () => {
  const saved = await redis.hGetAll(KEY);
  const { searchTitle, searchImage, searchUntil } = saved;
  if (!searchTitle || !searchImage || !searchUntil) return;
  if (
    saved.postedFor !== saved.reachedAt ||
    nowSeconds() > Number(searchUntil)
  ) {
    await redis.hDel(KEY, SEARCH_FIELDS);
    return;
  }
  const posts = await reddit
    .getNewPosts({
      subredditName: context.subredditName,
      limit: CARD_SEARCH_POSTS,
      pageSize: CARD_SEARCH_POSTS,
    })
    .all();
  const searchFrom = (Number(searchUntil) - CARD_SEARCH_SECONDS - 60) * 1000;
  const post =
    posts.find(({ url }) => url === searchImage) ??
    posts.find(
      ({ title, createdAt }) =>
        title === searchTitle && createdAt.getTime() >= searchFrom
    );
  if (!post) return;
  await redis.hSet(KEY, {
    postedUrl: `https://www.reddit.com${post.permalink}`,
  });
  await redis.hDel(KEY, SEARCH_FIELDS);
};

/** Lets someone try again after a post that failed. */
export const releaseCardPost = async ({ reachedAt }: Milestone) => {
  await redis.hDel(CARD_KEY, [String(reachedAt)]);
};
