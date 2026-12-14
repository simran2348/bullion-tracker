import { canRunAsUser, context, showLoginPrompt } from '@devvit/web/client';
import { useState } from 'react';
import type { MouseEvent } from 'react';

type JoinStatus = 'idle' | 'joining' | 'joined' | 'failed';

const requestJoin = async (event: Event): Promise<JoinStatus> => {
  try {
    // Reddit asks the user for permission here. Without it, joining fails.
    if (!(await canRunAsUser(event))) return 'failed';
    const response = await fetch('/api/join', { method: 'POST' });
    return response.ok ? 'joined' : 'failed';
  } catch (error) {
    console.error('Could not join:', error);
    return 'failed';
  }
};

/** Reddit does not tell apps who is already a member, so we start at idle. */
export const useJoin = () => {
  const [status, setStatus] = useState<JoinStatus>('idle');
  const join = ({ nativeEvent }: MouseEvent) => {
    if (!context.userId) {
      showLoginPrompt();
      return;
    }
    setStatus('joining');
    void requestJoin(nativeEvent).then(setStatus);
  };
  return { status, join };
};
