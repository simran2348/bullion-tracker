/** A goal the subreddit reached, and when. */
export type Milestone = {
  goal: number;
  /** Unix seconds. */
  reachedAt: number;
  /** A moderator has posted the goal card for it. */
  isPosted: boolean;
  /** The posted card, or null until Reddit has given a link to it. */
  postUrl: string | null;
};

export type Community = {
  /** Without the r/ in front. */
  name: string;
  members: number;
  /** The goal being worked towards now. It is always above the last one reached. */
  goal: number;
  /** The latest goal reached, or null before the first. */
  reached: Milestone | null;
};

/** The reply to a join: the new count, or null if it could not be read. */
export type Joined = {
  community: Community | null;
};

/** Whether the viewer joined through the app, on any device. */
export type JoinRecord = {
  hasJoined: boolean;
};

/** What the post needs to know about the person looking at it. */
export type Viewer = {
  /** Moderators can post the goal card to the subreddit. */
  isModerator: boolean;
};

export type GoalCardPost = {
  title: string;
  /** The card, drawn as a PNG data URL. */
  image: string;
};

export type GoalCardPosted = {
  /** The new post, or the subreddit's newest posts if Reddit has no link yet. */
  url: string;
  /** False while Reddit is still building the image post. */
  isReady: boolean;
};
