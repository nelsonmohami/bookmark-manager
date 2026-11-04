export type TagDraft = { name: string; slug: string };

export type TagWithCount = TagDraft & { id: string; count: number };

export interface TagReader {
  /** All tags with bookmark counts. `archived` selects which bookmarks are counted. */
  listWithCounts(archived?: boolean): Promise<TagWithCount[]>;
}
