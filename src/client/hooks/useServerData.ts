import { useEffect, useState } from 'react';

const fetchJson = async <T>(path: string): Promise<T | null> => {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body: T = await response.json();
    return body;
  } catch (error) {
    console.error(`Could not load ${path}:`, error);
    return null;
  }
};

/**
 * Loads JSON from our own server, and again on a timer if asked. A failed
 * reload keeps showing what we already have.
 */
export const useServerData = <T>(path: string, reloadMs?: number) => {
  const [data, setData] = useState<T | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const load = async () => {
      const body = await fetchJson<T>(path);
      if (!isCurrent) return;
      if (body) setData(body);
      setHasFailed(body === null);
    };
    void load();
    const timer =
      reloadMs &&
      setInterval(() => {
        if (document.visibilityState === 'visible') void load();
      }, reloadMs);
    return () => {
      isCurrent = false;
      if (timer) clearInterval(timer);
    };
  }, [path, reloadMs, attempt]);

  const retry = () => {
    setHasFailed(false);
    setAttempt(attempt + 1);
  };
  return {
    data,
    hasFailed: hasFailed && data === null,
    retry,
    /** Shows newer data straight away, such as a reply to an action. */
    replace: setData,
  };
};
