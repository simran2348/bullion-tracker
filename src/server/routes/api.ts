import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type { Community } from '../../shared/community';
import type { Market } from '../../shared/market';
import { getCommunity } from '../core/community';
import { getMarket } from '../core/rates';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

/** Reads saved rates only. Visitors never trigger a call to the price API. */
api.get('/market', async (c) => {
  try {
    return c.json<Market>(await getMarket());
  } catch (error) {
    console.error('Could not read saved rates:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load rates' },
      500
    );
  }
});

api.get('/community', async (c) => {
  try {
    return c.json<Community>(await getCommunity());
  } catch (error) {
    console.error('Could not read the member count:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load the member count' },
      500
    );
  }
});

/** Joins the subreddit as the person who tapped, never on its own. */
api.post('/join', async (c) => {
  if (!context.userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Log in to join' },
      401
    );
  }
  try {
    await reddit.subscribeToCurrentSubreddit();
    return c.json({ status: 'success' });
  } catch (error) {
    // Expected until Reddit approves the app, so keep it to one line.
    console.error(
      `Could not join for a user: ${error instanceof Error ? error.message : error}`
    );
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not join' },
      502
    );
  }
});
