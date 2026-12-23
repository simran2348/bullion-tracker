import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_GST_PERCENT, orderMetals } from '../shared/bullion';
import type { BullionProperties } from '../shared/bullion';
import type { Community, JoinRecord } from '../shared/community';
import type { Market } from '../shared/market';
import { Home } from './components/Home';
import { LoadScreen } from './components/LoadScreen';
import { Tracker } from './components/Tracker';
import { useServerData } from './hooks/useServerData';
import { useStoredMetal } from './hooks/useStoredMetal';
import { nextMetalId } from './lib/metals';

/**
 * The server asks Reddit for the count every minute. Reading the saved copy
 * twice as often shows a new count within about 30 seconds of that.
 */
const COMMUNITY_RELOAD_MS = 30_000;

/**
 * The post waits this long at most to hear the subreddit's core metal and
 * whether the viewer joined, then opens in gold, showing Join.
 */
const FIRST_LOAD_WAIT_MS = 3_000;

export const Splash = () => {
  const [page, setPage] = useState<'home' | 'rates'>('home');
  const community = useServerData<Community>(
    '/api/community',
    COMMUNITY_RELOAD_MS
  );
  const market = useServerData<Market>('/api/market');
  // Loaded with everything else, so the calculator has it before it opens.
  const bullion = useServerData<BullionProperties>('/api/bullion');
  // Asked now, so the Join button is right the first time it shows.
  const joinRecord = useServerData<JoinRecord>('/api/joined');
  const [isWaitOver, setIsWaitOver] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsWaitOver(true), FIRST_LOAD_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);
  // One metal colours the whole post, on both pages.
  const { metalId, coreMetal, isKnown, chooseMetal } = useStoredMetal({
    coreMetal: bullion.data?.coreMetal ?? null,
    isDone: bullion.data !== null || bullion.hasFailed || isWaitOver,
  });
  const isJoinKnown =
    joinRecord.data !== null || joinRecord.hasFailed || isWaitOver;
  const metalOrder = orderMetals(coreMetal);
  const openHome = () => setPage('home');
  const openRates = () => setPage('rates');

  if (page === 'rates') {
    return market.data && isKnown ? (
      <Tracker
        market={market.data}
        metalOrder={metalOrder}
        metalId={metalId}
        onMetalChange={chooseMetal}
        onHome={openHome}
        gstPercent={bullion.data?.gstPercent ?? DEFAULT_GST_PERCENT}
      />
    ) : (
      <LoadScreen
        metalId={metalId}
        what="the rates"
        hasFailed={market.hasFailed}
        onRetry={market.retry}
        other={{ label: 'Member goal', onOpen: openHome }}
      />
    );
  }
  return community.data && isKnown && isJoinKnown ? (
    <Home
      community={community.data}
      market={market.data}
      metalOrder={metalOrder}
      metalId={metalId}
      onSwitchMetal={() => chooseMetal(nextMetalId(metalId))}
      onOpenRates={openRates}
      onCommunityChange={community.replace}
      hasJoined={joinRecord.data?.hasJoined ?? false}
    />
  ) : (
    <LoadScreen
      metalId={metalId}
      what="the member count"
      hasFailed={community.hasFailed}
      onRetry={community.retry}
      other={{ label: 'See rates', onOpen: openRates }}
    />
  );
};

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
