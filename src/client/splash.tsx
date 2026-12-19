import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_GST_PERCENT } from '../shared/bullion';
import type { BullionProperties } from '../shared/bullion';
import type { Community } from '../shared/community';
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

export const Splash = () => {
  const [page, setPage] = useState<'home' | 'rates'>('home');
  // One metal colours the whole post, on both pages.
  const { metalId, chooseMetal } = useStoredMetal();
  const community = useServerData<Community>(
    '/api/community',
    COMMUNITY_RELOAD_MS
  );
  const market = useServerData<Market>('/api/market');
  // Loaded with everything else, so the calculator has it before it opens.
  const bullion = useServerData<BullionProperties>('/api/bullion');
  const openHome = () => setPage('home');
  const openRates = () => setPage('rates');

  if (page === 'rates') {
    return market.data ? (
      <Tracker
        market={market.data}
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
  return community.data ? (
    <Home
      community={community.data}
      market={market.data}
      metalId={metalId}
      onSwitchMetal={() => chooseMetal(nextMetalId(metalId))}
      onOpenRates={openRates}
      onCommunityChange={community.replace}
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
