export const TITLE_MAX_LENGTH = 100;

/** Only regular web pages can be bookmarked (not chrome://, file:, the new-tab page, ...). */
export function isBookmarkable(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export type ActiveTab = { id: number; title: string; url: string };
