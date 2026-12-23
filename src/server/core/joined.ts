import { redis } from '@devvit/web/server';

/** How long the app remembers that an account joined through it. */
const KEEP_MS = 365 * 24 * 60 * 60 * 1000;

const keyFor = (userId: string) => `joined:${userId}`;

/** Whether this account joined the subreddit through the app's Join button. */
export const hasJoined = async (userId: string) =>
  (await redis.exists(keyFor(userId))) > 0;

/**
 * Remembers for a year that this account joined through the app, so every
 * device it uses shows See top posts. Saves only the user ID. True if the app
 * had no record of it.
 */
export const rememberJoin = async (userId: string) => {
  const isNew = !(await hasJoined(userId));
  await redis.set(keyFor(userId), '1', {
    expiration: new Date(Date.now() + KEEP_MS),
  });
  return isNew;
};
