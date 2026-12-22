import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { MAX_GST_PERCENT, formatGstPercent } from '../../shared/bullion';
import { METAL_IDS, METAL_NAMES } from '../../shared/market';
import { getBullionProperties } from '../core/bullion';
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

menu.post('/bullion-properties', async (c) => {
  try {
    const { gstPercent, coreMetal } = await getBullionProperties();
    return c.json<UiResponse>({
      showForm: {
        name: 'bullionProperties',
        form: {
          title: 'Set bullion properties',
          description: 'Every post from this app in your subreddit uses these.',
          fields: [
            {
              name: 'gst',
              label: 'GST (%)',
              type: 'string',
              required: true,
              defaultValue: formatGstPercent(gstPercent),
              helpText: `Added to the metal price and making charge in the calculator. The default is 3%. Use a number from 0 to ${MAX_GST_PERCENT}, such as 3 or 1.5.`,
            },
            {
              name: 'coreMetal',
              label: 'Core metal',
              type: 'select',
              required: true,
              options: METAL_IDS.map((metalId) => ({
                label: METAL_NAMES[metalId],
                value: metalId,
              })),
              defaultValue: [coreMetal],
              helpText:
                'Posts open in its colours and list it first, on the rates page and in the ticker. Anyone who has picked other colours keeps them. The default is gold.',
            },
          ],
          acceptLabel: 'Save',
        },
      },
    });
  } catch (error) {
    console.error('Could not open the bullion properties form:', error);
    return c.json<UiResponse>({ showToast: 'Could not load the settings' });
  }
});
