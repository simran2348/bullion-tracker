import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { getGoalStep, refreshCommunity } from '../core/community';
import { createPost } from '../core/post';

export const menu = new Hono();

const count = new Intl.NumberFormat('en-IN');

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
    const [{ members, goal }, step] = await Promise.all([
      refreshCommunity(),
      getGoalStep(),
    ]);
    return c.json<UiResponse>({
      showForm: {
        name: 'memberGoal',
        form: {
          title: 'Set member goal',
          description: `You have ${count.format(members)} members. Every post from this app in your subreddit shows the new goal.`,
          fields: [
            {
              name: 'goal',
              label: 'Goal',
              type: 'number',
              required: true,
              defaultValue: goal,
            },
            {
              name: 'step',
              label: 'Next goal interval',
              type: 'number',
              helpText:
                'Each time a goal is reached, the next one is this many members higher. A goal of 500 with an interval of 500 goes on to 1,000, then 1,500. Leave it empty and the app picks the next round number.',
              ...(step && { defaultValue: step }),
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
