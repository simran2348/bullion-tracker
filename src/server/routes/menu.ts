import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { refreshCommunity, suggestGoal } from '../core/community';
import { createPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/member-goal', async (c) => {
  try {
    const { members, goal, reachedAt } = await refreshCommunity();
    return c.json<UiResponse>({
      showForm: {
        name: 'memberGoal',
        form: {
          title: 'Set member goal',
          description: `You have ${members} members. Every post from this app in your subreddit shows the new goal.`,
          fields: [
            {
              name: 'goal',
              label: 'Goal',
              type: 'number',
              required: true,
              defaultValue: reachedAt ? suggestGoal(members) : goal,
            },
          ],
          acceptLabel: 'Set goal',
        },
      },
    });
  } catch (error) {
    console.error('Could not open the member goal form:', error);
    return c.json<UiResponse>({ showToast: 'Could not load the member count' });
  }
});
