import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { refreshCommunity, setGoal } from '../core/community';

type MemberGoalValues = {
  goal?: number;
};

export const forms = new Hono();

forms.post('/member-goal', async (c) => {
  try {
    const { goal } = await c.req.json<MemberGoalValues>();
    const { members } = await refreshCommunity();
    if (!Number.isSafeInteger(goal) || goal === undefined || goal <= members) {
      return c.json<UiResponse>({
        showToast: `Pick a whole number above ${members}, your current member count.`,
      });
    }
    await setGoal(goal);
    return c.json<UiResponse>({
      showToast: {
        text: `New goal: ${goal} members. Refresh the post to see it.`,
        appearance: 'success',
      },
    });
  } catch (error) {
    console.error('Could not set the member goal:', error);
    return c.json<UiResponse>({ showToast: 'Could not set the goal' });
  }
});
