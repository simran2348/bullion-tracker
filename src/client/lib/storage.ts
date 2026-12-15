/*
 * Small values kept in this browser only, never sent anywhere. Reddit clears
 * them whenever a new version of the app is installed, and some browsers
 * switch storage off, such as in private windows. Either way the post works,
 * and simply forgets.
 */

export const readStored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeStored = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do: it is forgotten next time.
  }
};
