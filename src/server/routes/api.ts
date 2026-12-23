import { Hono } from 'hono';
import { context, media, reddit } from '@devvit/web/server';
import type {
  Community,
  GoalCardPosted,
  Joined,
  JoinRecord,
  Viewer,
} from '../../shared/community';
import type { BullionProperties } from '../../shared/bullion';
import type { Market } from '../../shared/market';
import {
  claimCardPost,
  countMembers,
  finishCardPost,
  getCommunity,
  recordJoin,
  refreshCommunity,
  releaseCardPost,
} from '../core/community';
import type { PostedCard } from '../core/community';
import { getBullionProperties } from '../core/bullion';
import { hasJoined, rememberJoin } from '../core/joined';
import { getMarket } from '../core/rates';

type ErrorResponse = {
  status: 'error';
  message: string;
};

const PNG_PREFIX = 'data:image/png;base64,';
/** About 6 MB of PNG. The card is drawn at about a tenth of that. */
const MAX_IMAGE_LENGTH = 8_000_000;
/** Reddit's limit for a post title. */
const MAX_TITLE_LENGTH = 300;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const describe = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/**
 * Reddit builds image posts in the background and has no post ID for them at
 * first, so its library throws this. The post is still on its way.
 */
const isBuildingPost = (error: unknown) =>
  describe(error).includes('being created asynchronously');

/** Logged-out visitors are never moderators. */
const isModerator = async () => {
  if (!context.userId) return false;
  const user = await reddit.getCurrentUser();
  const permissions = await user?.getModPermissionsForSubreddit(
    context.subredditName
  );
  return (permissions?.length ?? 0) > 0;
};

/** Uploads the card and posts it from the moderator's account. */
/** Posts the card. url is null while Reddit is still creating the post. */
const submitCard = async (
  title: string,
  image: string
): Promise<PostedCard> => {
  const { mediaUrl } = await media.upload({ url: image, type: 'image' });
  try {
    const post = await reddit.submitPost({
      subredditName: context.subredditName,
      title,
      kind: 'image',
      imageUrls: [mediaUrl],
      runAs: 'USER',
    });
    return {
      url: `https://www.reddit.com${post.permalink}`,
      title,
      image: mediaUrl,
    };
  } catch (error) {
    if (!isBuildingPost(error)) throw error;
    return { url: null, title, image: mediaUrl };
  }
};

export const api = new Hono();

/** Reads saved rates only. Visitors never trigger a call to the price API. */
api.get('/bullion', async (c) => {
  try {
    return c.json<BullionProperties>(await getBullionProperties());
  } catch (error) {
    console.error('Could not read the bullion properties:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load the settings' },
      500
    );
  }
});

api.get('/market', async (c) => {
  try {
    return c.json<Market>(await getMarket());
  } catch (error) {
    console.error('Could not read saved rates:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load rates' },
      500
    );
  }
});

api.get('/community', async (c) => {
  try {
    return c.json<Community>(await getCommunity());
  } catch (error) {
    console.error('Could not read the member count:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load the member count' },
      500
    );
  }
});

/**
 * Joins the subreddit as the person who tapped, never on its own. Replies
 * with the updated member count, or null if only the count could not be read.
 */
/** Whether the viewer joined through the app, so every device shows it. */
api.get('/joined', async (c) => {
  const { userId } = context;
  if (!userId) return c.json<JoinRecord>({ hasJoined: false });
  try {
    return c.json<JoinRecord>({ hasJoined: await hasJoined(userId) });
  } catch (error) {
    console.error(`Could not check for a join: ${describe(error)}`);
    return c.json<JoinRecord>({ hasJoined: false });
  }
});

api.post('/join', async (c) => {
  const { userId } = context;
  if (!userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Log in to join' },
      401
    );
  }
  // Reddit is slow to count new members, so note the count before joining.
  const countBefore = await countMembers().catch(() => null);
  try {
    await reddit.subscribeToCurrentSubreddit();
  } catch (error) {
    // Expected until Reddit approves the app, so keep it to one line.
    console.error(`Could not join for a user: ${describe(error)}`);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not join' },
      502
    );
  }
  // Someone the app already counted is a member already, so no bump for them.
  const isNewJoin = await rememberJoin(userId).catch((error: unknown) => {
    console.error(`Joined, but could not remember it: ${describe(error)}`);
    return true;
  });
  try {
    const community =
      countBefore === null || !isNewJoin
        ? await refreshCommunity()
        : await recordJoin(countBefore);
    return c.json<Joined>({ community });
  } catch (error) {
    // They are in. The count catches up on the next refresh.
    console.error(`Joined, but could not update the count: ${describe(error)}`);
    return c.json<Joined>({ community: null });
  }
});

/** Asked only while the goal card is showing, to decide on the Post button. */
api.get('/viewer', async (c) => {
  try {
    return c.json<Viewer>({ isModerator: await isModerator() });
  } catch (error) {
    console.error(`Could not check for a moderator: ${describe(error)}`);
    return c.json<Viewer>({ isModerator: false });
  }
});

/**
 * Posts the goal card as an image, from the moderator's own account, with the
 * title they chose. Anyone can call /api/ routes, so this checks again.
 */
api.post('/goal-card', async (c) => {
  try {
    if (!(await isModerator())) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Only moderators can post the card' },
        403
      );
    }
    const body: unknown = await c.req.json().catch(() => null);
    const title =
      isRecord(body) && typeof body.title === 'string' ? body.title.trim() : '';
    const image =
      isRecord(body) && typeof body.image === 'string' ? body.image : '';
    if (!title || title.length > MAX_TITLE_LENGTH) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'The title needs 1 to 300 characters' },
        400
      );
    }
    if (!image.startsWith(PNG_PREFIX) || image.length > MAX_IMAGE_LENGTH) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'The card image is not a PNG' },
        400
      );
    }
    const { reached } = await getCommunity();
    if (!reached) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'No goal has been reached yet' },
        409
      );
    }
    const claim = await claimCardPost(reached);
    if (claim !== 'claimed') {
      return c.json<ErrorResponse>(
        {
          status: 'error',
          message:
            claim === 'posted'
              ? 'Another moderator already posted the card.'
              : 'Another moderator is posting the card right now.',
        },
        409
      );
    }
    let posted: PostedCard;
    try {
      posted = await submitCard(title, image);
    } catch (error) {
      await releaseCardPost(reached);
      throw error;
    }
    // The post exists either way, so a failure here is only logged. The claim
    // expires, and the Post button could come back for others.
    await finishCardPost(reached, posted).catch((error: unknown) => {
      console.error(
        `Posted the card, but could not record it: ${describe(error)}`
      );
    });
    return c.json<GoalCardPosted>({
      url:
        posted.url ?? `https://www.reddit.com/r/${context.subredditName}/new/`,
      isReady: posted.url !== null,
    });
  } catch (error) {
    console.error(`Could not post the goal card: ${describe(error)}`);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not post the card' },
      502
    );
  }
});
