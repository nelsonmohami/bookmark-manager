export type TagDraft = { name: string; slug: string };

export type TagWithCount = TagDraft & { id: string; count: number };

export interface TagReader {
  /** The user's tags with bookmark counts. `archived` selects which bookmarks are counted. */
  listWithCounts(userId: string, archived?: boolean): Promise<TagWithCount[]>;
}
