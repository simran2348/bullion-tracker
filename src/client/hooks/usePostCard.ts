import { useState } from 'react';
import type { RefObject } from 'react';
import { navigateTo, showForm, showToast } from '@devvit/web/client';
import type { GoalCardPost, GoalCardPosted } from '../../shared/community';
import { drawGoalCard } from '../lib/goalCardImage';
import type { GoalCardText } from '../lib/goalCardImage';

type PostStatus =
  | { status: 'idle' }
  | { status: 'posting' }
  /** Another moderator posted it, or is posting it right now. */
  | { status: 'taken' }
  | { status: 'posted'; url: string; isReady: boolean };

const POST_LABELS = {
  idle: 'Post',
  posting: 'Posting…',
  taken: 'Post',
  posted: 'View post',
};

/** Reddit's limit for a post title. */
const MAX_TITLE_LENGTH = 300;

const readMessage = async (response: Response) => {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
    ) {
      return body.message;
    }
  } catch {
    // No message to show, so the general one will do.
  }
  return 'Could not post the card';
};

/**
 * For moderators: asks for a title, draws the card as an image and posts it to
 * the subreddit from their account. Afterwards the button opens the new post.
 */
export const usePostCard = (
  card: GoalCardText,
  cardRef: RefObject<HTMLElement | null>
) => {
  const [state, setState] = useState<PostStatus>({ status: 'idle' });

  const post = async () => {
    if (state.status === 'posted') {
      navigateTo(state.url);
      return;
    }
    if (state.status === 'posting') return;

    const result = await showForm({
      title: 'Post the goal card',
      description:
        'Posts this card as an image in your subreddit, from your account.',
      acceptLabel: 'Post',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Post title',
          required: true,
          defaultValue: `r/${card.name} just reached ${card.goal} members! Thank you all 🎉`,
        },
      ],
    });
    if (result.action !== 'SUBMITTED') return;
    const title = result.values.title.trim();
    if (!title || title.length > MAX_TITLE_LENGTH) {
      showToast(`Titles need 1 to ${MAX_TITLE_LENGTH} characters.`);
      return;
    }
    const element = cardRef.current;
    if (!element) return;

    setState({ status: 'posting' });
    try {
      const body: GoalCardPost = {
        title,
        image: await drawGoalCard(element, card),
      };
      const response = await fetch('/api/goal-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        showToast(await readMessage(response));
        setState({ status: response.status === 409 ? 'taken' : 'idle' });
        return;
      }
      const posted: GoalCardPosted = await response.json();
      setState({ status: 'posted', ...posted });
      showToast({
        text: posted.isReady
          ? 'Posted the goal card'
          : 'Posted. It can take a minute to show up in the subreddit.',
        appearance: 'success',
      });
    } catch (error) {
      console.error('Could not post the goal card:', error);
      showToast('Could not post the card');
      setState({ status: 'idle' });
    }
  };

  // Without a link to the post yet, the button opens the newest posts.
  const label =
    state.status === 'posted' && !state.isReady
      ? 'See new posts'
      : POST_LABELS[state.status];
  return { status: state.status, label, post };
};
