import { redis, settings } from '@devvit/web/server';
import { METAL_IDS } from '../../shared/market';
import type { Market, MetalId, MetalRates } from '../../shared/market';
import seed from '../data/seed.json';

const HISTORY_URL = 'https://api.dharun.dev/v1/bullion/history';

/**
 * Reddit blocks the price API until it approves the domain. Set this to true
 * once it has, and the next scheduled run will catch up.
 */
const IS_PRICE_API_APPROVED: boolean = false;

/** When the rates in seed.json were fetched. */
const SEED_REFRESHED_AT = Date.parse('2026-12-14T16:54:00+05:30') / 1000;

/** The first fetch asks for a year. Later ones only need to catch up. */
const FIRST_FETCH_DAYS = 370;
const CATCH_UP_DAYS = 10;

const SESSION_TIMES = { AM: '12:00', PM: '17:00' };

/** A silent change of unit would put every price out, so refuse other units. */
const UNITS: Record<MetalId, string> = {
  gold: '10 grams',
  silver: '1 kg',
  platinum: '10 grams',
};

/** A hash of unix seconds to rupees, so saving a rate twice is harmless. */
const keyFor = (metal: MetalId) => `rates:${metal}`;
const refreshedKeyFor = (metal: MetalId) => `refreshed:${metal}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const toEntry = (rate: unknown): [string, string] => {
  if (isRecord(rate)) {
    const { date, session, rupees } = rate;
    if (
      (session === 'AM' || session === 'PM') &&
      typeof rupees === 'number' &&
      rupees > 0
    ) {
      const time = Date.parse(`${date}T${SESSION_TIMES[session]}:00+05:30`);
      if (!Number.isNaN(time)) return [String(time / 1000), String(rupees)];
    }
  }
  throw new Error(`Unexpected rate: ${JSON.stringify(rate)}`);
};

const parseHistory = (metal: MetalId, body: unknown) => {
  const data = isRecord(body) ? body.data : undefined;
  if (!isRecord(data) || !Array.isArray(data.rates)) {
    throw new Error('Unexpected response shape');
  }
  if (data.metal !== metal || data.unit !== UNITS[metal]) {
    throw new Error(`Unexpected rates: ${data.metal} per ${data.unit}`);
  }
  return Object.fromEntries(data.rates.map(toEntry));
};

const refreshMetal = async (metal: MetalId) => {
  // The API also answers without a key, at a lower rate limit.
  const apiKey = await settings.get<string>('bullionApiKey');
  const isFirstFetch = (await redis.hLen(keyFor(metal))) === 0;
  const query = new URLSearchParams({
    metal,
    purity: '999',
    days: String(isFirstFetch ? FIRST_FETCH_DAYS : CATCH_UP_DAYS),
  });
  const response = await fetch(`${HISTORY_URL}?${query}`, {
    headers: apiKey ? { 'X-API-Key': apiKey } : {},
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const rates = parseHistory(metal, await response.json());
  if (Object.keys(rates).length > 0) await redis.hSet(keyFor(metal), rates);
  const now = Math.floor(Date.now() / 1000);
  await redis.set(refreshedKeyFor(metal), String(now));
};

/**
 * Pulls the newest rates into Redis. Never throws: one metal failing does not
 * stop the others, and whatever was saved before stays in place.
 */
export const refreshRates = async () => {
  if (!IS_PRICE_API_APPROVED) return;
  const results = await Promise.allSettled(METAL_IDS.map(refreshMetal));
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(`Could not refresh ${METAL_IDS[index]}:`, result.reason);
    }
  });
};

const readRates = async (metal: MetalId): Promise<MetalRates> => {
  const [saved, refreshedAt] = await Promise.all([
    redis.hGetAll(keyFor(metal)),
    redis.get(refreshedKeyFor(metal)),
  ]);
  const rates = Object.entries({ ...seed[metal], ...saved })
    .map(([time, price]) => ({ time: Number(time), price: Number(price) }))
    .sort((a, b) => a.time - b.time);
  return {
    times: rates.map(({ time }) => time),
    prices: rates.map(({ price }) => price),
    refreshedAt: Number(refreshedAt ?? SEED_REFRESHED_AT),
  };
};

/** Everything saved so far, on top of the history that ships with the app. */
export const getMarket = async (): Promise<Market> => {
  const [gold, silver, platinum] = await Promise.all([
    readRates('gold'),
    readRates('silver'),
    readRates('platinum'),
  ]);
  return { gold, silver, platinum };
};
