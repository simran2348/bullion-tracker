import { redis } from '@devvit/web/server';
import { DEFAULT_GST_PERCENT, MAX_GST_PERCENT } from '../../shared/bullion';
import type { BullionProperties } from '../../shared/bullion';

/** A hash of the moderators' settings for the rates: gstPercent. */
const KEY = 'bullion';

export const getBullionProperties = async (): Promise<BullionProperties> => {
  const saved = await redis.hGet(KEY, 'gstPercent');
  return { gstPercent: saved ? Number(saved) : DEFAULT_GST_PERCENT };
};

export const setBullionProperties = async ({
  gstPercent,
}: BullionProperties) => {
  await redis.hSet(KEY, { gstPercent: String(gstPercent) });
};

/**
 * Reads a GST rate as moderators type it, such as "3", "3%" or "1.5", with up
 * to two decimal places. Null if it is not a rate from 0 to the maximum.
 */
export const parseGstPercent = (text: unknown) => {
  if (typeof text !== 'string') return null;
  const match = /^\s*(\d{1,2}(?:\.\d{1,2})?)\s*%?\s*$/.exec(text);
  if (!match) return null;
  const value = Number(match[1]);
  return value <= MAX_GST_PERCENT ? value : null;
};
