import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { refreshRates } from '../core/rates';

export const scheduler = new Hono();

/** Runs every 10 minutes. The schedule is in devvit.json. */
scheduler.post('/refresh-rates', async (c) => {
  await refreshRates();
  return c.json<TaskResponse>({}, 200);
});
