import { context, showLoginPrompt, showToast } from '@devvit/web/client';
import { useEffect, useRef, useState } from 'react';
import type { Community, Joined } from '../../shared/community';
import { readStored, writeStored } from '../lib/storage';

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
 * Where this device remembers that this account joined this subreddit through
 * the app. Null when logged out.
 */
const joinedKey = () =>
  context.userId && context.subredditId
    ? `bullion-tracker:joined:${context.subredditId}:${context.userId}`
    : null;

const hasJoinedHere = () => {
  const key = joinedKey();
  return key !== null && readStored(key) === 'yes';
};

const rememberHere = () => {
  const key = joinedKey();
  if (key) writeStored(key, 'yes');
};

/**
 * Reddit does not tell apps who is a member, so the app remembers who joined
 * through it: on its server for a year, which hasJoined reports, and on this
 * device, which answers straight away. Someone who leaves from the subreddit's
 * page still counts as joined. onCount gets the member count straight after
 * joining, as Reddit is slow to show it.
 */
export const useJoin = (
  onCount: (community: Community) => void,
  hasJoined: boolean
) => {
  const [status, setStatus] = useState<JoinStatus>(() =>
    hasJoinedHere() ? 'joined' : 'idle'
  );
  // Keeps a join made on another device, so this one knows next time too.
  useEffect(() => {
    if (hasJoined) rememberHere();
  }, [hasJoined]);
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
      if (!joined) return;
      rememberHere();
      showToast({ text: 'You’re in. Welcome!', appearance: 'success' });
    });
  };
  const shown: JoinStatus = status === 'idle' && hasJoined ? 'joined' : status;
  return { status: shown, join };
};
