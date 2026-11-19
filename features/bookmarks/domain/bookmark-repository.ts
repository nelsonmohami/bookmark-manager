import type { BookmarkFilters } from "@/features/search/search-params";
import type { TagDraft } from "@/features/tags/domain/tag-repository";
import type { BookmarkWithTags } from "../types";

export type BookmarkDraft = {
  title: string;
  url: string;
  description: string | null;
  favicon: string | null;
  tags: TagDraft[];
};

export interface BookmarkReader {
  findById(id: string): Promise<BookmarkWithTags | null>;
  /** `url` must already be normalized. */
  findByUrl(url: string): Promise<BookmarkWithTags | null>;
  list(filters: BookmarkFilters): Promise<BookmarkWithTags[]>;
}

/**
 * Write methods throw NotFoundError when the bookmark doesn't exist, and
 * ValidationError when the URL is already used by another bookmark.
 */
export interface BookmarkWriter {
  create(draft: BookmarkDraft): Promise<{ id: string }>;
  update(id: string, draft: BookmarkDraft): Promise<void>;
  setPinned(id: string, pinned: boolean): Promise<void>;
  setArchived(id: string, isArchived: boolean): Promise<void>;
  recordVisit(id: string): Promise<{ url: string }>;
  delete(id: string): Promise<void>;
}
