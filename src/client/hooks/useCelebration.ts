import { useState } from 'react';
import type { Milestone } from '../../shared/community';
import { readStored, writeStored } from '../lib/storage';

/** When the goal this person last said Yayy to was reached. */
const KEY = 'bullion-tracker:celebrated';
/** After this, the card is old news and the progress shows instead. */
const CELEBRATE_FOR_SECONDS = 7 * 86_400;

/**
 * The goal card shows for a week after a goal is reached, until this person
 * taps Yayy. It comes back when the next goal is reached.
 */
export const useCelebration = (reached: Milestone | null) => {
  const [celebratedAt, setCelebratedAt] = useState(() => readStored(KEY));
  const [openedAt] = useState(() => Math.floor(Date.now() / 1000));
  const isCelebrating =
    reached !== null &&
    openedAt - reached.reachedAt < CELEBRATE_FOR_SECONDS &&
    String(reached.reachedAt) !== celebratedAt;
  const finish = () => {
    if (!reached) return;
    const reachedAt = String(reached.reachedAt);
    setCelebratedAt(reachedAt);
    writeStored(KEY, reachedAt);
  };
  return { isCelebrating, finish };
};
