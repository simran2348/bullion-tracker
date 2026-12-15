import { context, showLoginPrompt } from '@devvit/web/client';
import { useRef, useState } from 'react';
import type { Community, Joined } from '../../shared/community';

type JoinStatus = 'idle' | 'joining' | 'joined' | 'failed';

/**
 * Asks our server to join. There is no permission prompt first: Reddit's
 * prompt covers every permission the app has, including posting, which a
 * member tapping Join should not be asked about.
 */
const requestJoin = async (): Promise<Joined | null> => {
  try {
    const response = await fetch('/api/join', { method: 'POST' });
    if (!response.ok) return null;
    const joined: Joined = await response.json();
    return joined;
  } catch (error) {
    console.error('Could not join:', error);
    return null;
  }
};

/**
 * Reddit does not tell apps who is already a member, so we start at idle.
 * onCount gets the member count straight after joining, as Reddit is slow to
 * show it.
 */
export const useJoin = (onCount: (community: Community) => void) => {
  const [status, setStatus] = useState<JoinStatus>('idle');
  // A second tap while joining would only send the same request again.
  const isJoining = useRef(false);
  const join = () => {
    if (isJoining.current) return;
    if (!context.userId) {
      showLoginPrompt();
      return;
    }
    isJoining.current = true;
    setStatus('joining');
    void requestJoin().then((joined) => {
      isJoining.current = false;
      if (joined?.community) onCount(joined.community);
      setStatus(joined ? 'joined' : 'failed');
    });
  };
  return { status, join };
};
