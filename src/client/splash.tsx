import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IngotBuddy } from './components/IngotBuddy';
import { Tracker } from './components/Tracker';
import { useMarket } from './hooks/useMarket';

export const Splash = () => {
  const { state, retry } = useMarket();
  if (state.status === 'ready') return <Tracker market={state.market} />;

  const hasFailed = state.status === 'error';
  return (
    <main
      data-metal="gold"
      className="flex h-dvh flex-col items-center justify-center gap-3 bg-(--flood) p-4 font-sans text-sm font-bold text-(--ink)"
    >
      <IngotBuddy mood={hasFailed ? 'down' : 'flat'} />
      <p role="status">
        {hasFailed ? 'Couldn’t load the rates.' : 'Getting the rates…'}
      </p>
      {hasFailed && (
        <button
          type="button"
          onClick={retry}
          className="h-9 cursor-pointer rounded-xl bg-(--ink) px-4 text-(--flood) outline-offset-2 outline-(--ink) focus-visible:outline-2"
        >
          Try again
        </button>
      )}
    </main>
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
