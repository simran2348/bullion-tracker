import type { MarketSnapshot } from '../../shared/market';
import sample from './market.sample.json';

/** Swap this for a fetch to the server once the price API is wired up. */
export const market: MarketSnapshot = sample;
