import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { findPostedCard, refreshCommunity } from '../core/community';
import { refreshRates } from '../core/rates';

export const scheduler = new Hono();

/** Runs every 10 minutes. The schedules are in devvit.json. */
scheduler.post('/refresh-rates', async (c) => {
  await refreshRates();
  return c.json<TaskResponse>({}, 200);
});

/** Runs every minute. */
scheduler.post('/refresh-members', async (c) => {
  try {
    await refreshCommunity();
  } catch (error) {
    console.error('Could not refresh the member count:', error);
  }
  try {
    await findPostedCard();
  } catch (error) {
    console.error('Could not look for the posted goal card:', error);
  }
  return c.json<TaskResponse>({}, 200);
});
