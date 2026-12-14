import { Hono } from 'hono';
import type { Market } from '../../shared/market';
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
