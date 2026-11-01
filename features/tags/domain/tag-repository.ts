export type TagDraft = { name: string; slug: string };

export type TagWithCount = TagDraft & { id: string; count: number };

export interface TagReader {
  /** All tags with the number of non-archived bookmarks each. */
  listWithCounts(): Promise<TagWithCount[]>;
}
