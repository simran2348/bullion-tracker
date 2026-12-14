import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: `r/${context.subredditName} member goal and today’s gold rates`,
  });
};
