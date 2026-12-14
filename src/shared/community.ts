export type Community = {
  /** Without the r/ in front. */
  name: string;
  members: number;
  goal: number;
  /** Unix seconds when the goal was reached, or null while it is ahead. */
  reachedAt: number | null;
};
