import { METAL_IDS, METAL_NAMES } from '../../shared/market';
import type { MetalId } from '../../shared/market';

export type Purity = {
  label: string;
  /** How the metal reads mid-sentence, such as "22K gold". */
  item: string;
  hallmark: string;
  /** Share of the finest-purity price, the way IBJA derives its rates. */
  factor: number;
  /** True where IBJA publishes no rate and we work it out from 999. */
  isDerived?: boolean;
};

export type MetalInfo = {
  name: string;
  /** Weight that the market price is quoted for. */
  quoteGrams: number;
  quoteLabel: string;
  purities: [Purity, ...Purity[]];
};

export const METALS: Record<MetalId, MetalInfo> = {
  gold: {
    name: METAL_NAMES.gold,
    quoteGrams: 10,
    quoteLabel: '10 g',
    purities: [
      { label: '24K', item: '24K gold', hallmark: '999', factor: 1 },
      { label: '22K', item: '22K gold', hallmark: '916', factor: 0.916 },
      { label: '18K', item: '18K gold', hallmark: '750', factor: 0.75 },
    ],
  },
  silver: {
    name: METAL_NAMES.silver,
    quoteGrams: 1000,
    quoteLabel: '1 kg',
    purities: [
      { label: 'Fine', item: '999 silver', hallmark: '999', factor: 1 },
      {
        label: 'Sterling',
        item: '925 silver',
        hallmark: '925',
        factor: 0.925,
        isDerived: true,
      },
    ],
  },
  platinum: {
    name: METAL_NAMES.platinum,
    quoteGrams: 10,
    quoteLabel: '10 g',
    purities: [
      { label: 'Pure', item: '999 platinum', hallmark: '999', factor: 1 },
      {
        label: 'Jewellery',
        item: '950 platinum',
        hallmark: '950',
        factor: 0.95,
        isDerived: true,
      },
    ],
  },
};

/** The metal after this one, going round gold, silver and platinum. */
export const nextMetalId = (metalId: MetalId): MetalId =>
  METAL_IDS[(METAL_IDS.indexOf(metalId) + 1) % METAL_IDS.length] ?? 'gold';
