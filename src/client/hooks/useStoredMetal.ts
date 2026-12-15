import { useState } from 'react';
import { METAL_IDS } from '../../shared/market';
import type { MetalId } from '../../shared/market';
import { readStored, writeStored } from '../lib/storage';

const KEY = 'bullion-tracker:metal';

const isMetalId = (value: unknown): value is MetalId =>
  METAL_IDS.some((metalId) => metalId === value);

const readSaved = (): MetalId => {
  const saved = readStored(KEY);
  return isMetalId(saved) ? saved : 'gold';
};

/** The metal that colours the post, remembered for next time. */
export const useStoredMetal = () => {
  const [metalId, setMetalId] = useState<MetalId>(readSaved);
  const chooseMetal = (next: MetalId) => {
    setMetalId(next);
    writeStored(KEY, next);
  };
  return { metalId, chooseMetal };
};
