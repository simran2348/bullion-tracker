import { useEffect, useState } from 'react';
import { DEFAULT_CORE_METAL } from '../../shared/bullion';
import { isMetalId } from '../../shared/market';
import type { MetalId } from '../../shared/market';
import { readStored, writeStored } from '../lib/storage';

/** The metal this person picked, if they have. */
const CHOICE_KEY = 'bullion-tracker:metal';
/** The subreddit's core metal the last time the post loaded. */
const CORE_KEY = 'bullion-tracker:core-metal';

const readMetal = (key: string) => {
  const saved = readStored(key);
  return isMetalId(saved) ? saved : null;
};

type CoreMetalAnswer = {
  /** The core metal the moderators set, or null until the server says. */
  coreMetal: MetalId | null;
  /** True once the server has answered, failed or taken too long. */
  isDone: boolean;
};

/**
 * The metal that colours the post: the one this person picked, or else the
 * subreddit's core metal. The core metal from the last visit stands in while
 * the server is asked again, so the post opens in the right colours.
 */
export const useStoredMetal = ({ coreMetal, isDone }: CoreMetalAnswer) => {
  const [chosen, setChosen] = useState(() => readMetal(CHOICE_KEY));
  const [lastCore] = useState(() => readMetal(CORE_KEY));

  useEffect(() => {
    if (coreMetal) writeStored(CORE_KEY, coreMetal);
  }, [coreMetal]);

  const core = coreMetal ?? lastCore ?? (isDone ? DEFAULT_CORE_METAL : null);
  const chooseMetal = (next: MetalId) => {
    setChosen(next);
    writeStored(CHOICE_KEY, next);
  };
  return {
    metalId: chosen ?? core ?? DEFAULT_CORE_METAL,
    /** Listed first on the rates page and in the ticker. */
    coreMetal: core ?? DEFAULT_CORE_METAL,
    /** False only on a first visit, while the server is still deciding. */
    isKnown: core !== null,
    chooseMetal,
  };
};
