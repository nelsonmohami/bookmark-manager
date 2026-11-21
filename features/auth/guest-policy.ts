/** How many bookmarks a guest can add on top of the demo set. */
export const GUEST_BOOKMARK_LIMIT = 50;

/** Guests unused for this long are deleted the next time someone starts a guest session. */
export const GUEST_MAX_AGE_DAYS = 7;

export function guestBookmarkLimitError(count: number): string | null {
  if (count < GUEST_BOOKMARK_LIMIT) return null;
  return `Guests can save up to ${GUEST_BOOKMARK_LIMIT} bookmarks. Create an account to add more.`;
}

/** The limit error for this user, or null. Only guests are counted. */
export async function checkGuestLimit(
  user: { id: string; isAnonymous?: boolean | null },
  countBookmarks: (userId: string) => Promise<number>,
): Promise<string | null> {
  if (!user.isAnonymous) return null;
  return guestBookmarkLimitError(await countBookmarks(user.id));
}
