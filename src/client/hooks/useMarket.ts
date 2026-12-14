import { useEffect, useState } from 'react';
import type { Market } from '../../shared/market';

type MarketState =
  { status: 'loading' | 'error' } | { status: 'ready'; market: Market };

const loadMarket = async (): Promise<MarketState> => {
  try {
    const response = await fetch('/api/market');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { status: 'ready', market: await response.json() };
  } catch (error) {
    console.error('Could not load rates:', error);
    return { status: 'error' };
  }
};

/** The rates our server last saved. */
export const useMarket = () => {
  const [state, setState] = useState<MarketState>({ status: 'loading' });
  useEffect(() => {
    void loadMarket().then(setState);
  }, []);
  const retry = () => {
    setState({ status: 'loading' });
    void loadMarket().then(setState);
  };
  return { state, retry };
};
