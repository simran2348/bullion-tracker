import { redis } from '@devvit/web/server';
import {
  DEFAULT_CORE_METAL,
  DEFAULT_GST_PERCENT,
  MAX_GST_PERCENT,
} from '../../shared/bullion';
import type { BullionProperties } from '../../shared/bullion';
import { isMetalId } from '../../shared/market';

/** A hash of the moderators' settings for the rates: gstPercent, coreMetal. */
const KEY = 'bullion';

export const getBullionProperties = async (): Promise<BullionProperties> => {
  const saved = await redis.hGetAll(KEY);
  return {
    gstPercent: saved.gstPercent
      ? Number(saved.gstPercent)
      : DEFAULT_GST_PERCENT,
    coreMetal: isMetalId(saved.coreMetal)
      ? saved.coreMetal
      : DEFAULT_CORE_METAL,
  };
};

export const setBullionProperties = async ({
  gstPercent,
  coreMetal,
}: BullionProperties) => {
  await redis.hSet(KEY, { gstPercent: String(gstPercent), coreMetal });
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

/** Reads the core metal from the form's select field. Null if it is not one. */
export const parseCoreMetal = (choice: unknown) => {
  const value = Array.isArray(choice) ? choice[0] : undefined;
  return isMetalId(value) ? value : null;
};
