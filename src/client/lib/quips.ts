import type { MetalId } from '../../shared/market';
import type { Mood } from './trend';

const BY_MOOD: Record<Mood, [string, ...string[]]> = {
  up: ['Number go up.', 'Nani was right.', 'Look at me. Look at me.'],
  down: ['This is fine.', 'Gravity: undefeated.', 'I’m on sale, apparently.'],
  flat: ['Nothing ever happens.', 'Just resting.', 'Boring is a feature.'],
};

const BY_METAL: Record<MetalId, string> = {
  gold: 'Main character energy.',
  silver: 'Second place. Still shiny.',
  platinum: 'Rarer than gold, btw.',
};

export const getQuip = (metal: MetalId, mood: Mood, pokes: number) => {
  const quips = [...BY_MOOD[mood], BY_METAL[metal]];
  return quips[pokes % quips.length] ?? BY_MOOD[mood][0];
};
