import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { MAX_GST_PERCENT, formatGstPercent } from '../../shared/bullion';
import { METAL_NAMES } from '../../shared/market';
import {
  parseCoreMetal,
  parseGstPercent,
  setBullionProperties,
} from '../core/bullion';
import { refreshCommunity, setGoal } from '../core/community';

type MemberGoalValues = {
  goal?: number | null;
  step?: number | null;
};

type BullionPropertiesValues = {
  gst?: string;
  coreMetal?: string[];
};

export const forms = new Hono();

const count = new Intl.NumberFormat('en-IN');

const isWholeNumber = (value: unknown): value is number =>
  Number.isSafeInteger(value) && typeof value === 'number' && value >= 1;

forms.post('/member-goal', async (c) => {
  try {
    const { goal, step } = await c.req.json<MemberGoalValues>();
    const { members } = await refreshCommunity();
    if (!isWholeNumber(goal) || goal <= members) {
      return c.json<UiResponse>({
        showToast: `Pick a whole number above ${count.format(members)}, your current member count.`,
      });
    }
    // Left empty, or 0, the app picks the next round number each time.
    const hasStep = step !== undefined && step !== null && step !== 0;
    if (hasStep && !isWholeNumber(step)) {
      return c.json<UiResponse>({
        showToast:
          'Use a whole number for the interval, such as 500, or leave it empty.',
      });
    }
    await setGoal(goal, hasStep ? step : null);
    const then = hasStep
      ? `, then every ${count.format(step)} more`
      : ', then the next round number';
    return c.json<UiResponse>({
      showToast: {
        text: `New goal: ${count.format(goal)} members${then}. Refresh the post to see it.`,
        appearance: 'success',
      },
    });
  } catch (error) {
    console.error('Could not set the member goal:', error);
    return c.json<UiResponse>({ showToast: 'Could not set the goal' });
  }
});

forms.post('/bullion-properties', async (c) => {
  try {
    const values = await c.req.json<BullionPropertiesValues>();
    const gstPercent = parseGstPercent(values.gst);
    if (gstPercent === null) {
      return c.json<UiResponse>({
        showToast: `Use a GST rate from 0 to ${MAX_GST_PERCENT}, such as 3 or 1.5.`,
      });
    }
    const coreMetal = parseCoreMetal(values.coreMetal);
    if (coreMetal === null) {
      return c.json<UiResponse>({
        showToast: 'Pick gold, silver or platinum as the core metal.',
      });
    }
    await setBullionProperties({ gstPercent, coreMetal });
    return c.json<UiResponse>({
      showToast: {
        text: `Saved: GST ${formatGstPercent(gstPercent)}%, with ${METAL_NAMES[coreMetal].toLowerCase()} as the core metal. Refresh the post to see it.`,
        appearance: 'success',
      },
    });
  } catch (error) {
    console.error('Could not save the bullion properties:', error);
    return c.json<UiResponse>({ showToast: 'Could not save the settings' });
  }
});
