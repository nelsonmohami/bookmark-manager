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

/**
 * Every method is scoped to `userId`: a user can never read or change another
 * user's bookmarks. Someone else's bookmark behaves as if it doesn't exist.
 */
export interface BookmarkReader {
  findById(userId: string, id: string): Promise<BookmarkWithTags | null>;
  /** `url` must already be normalized. */
  findByUrl(userId: string, url: string): Promise<BookmarkWithTags | null>;
  list(userId: string, filters: BookmarkFilters): Promise<BookmarkWithTags[]>;
}

/**
 * Write methods throw NotFoundError when the bookmark doesn't exist, and
 * ValidationError when the URL is already used by another bookmark.
 */
export interface BookmarkWriter {
  create(userId: string, draft: BookmarkDraft): Promise<{ id: string }>;
  update(userId: string, id: string, draft: BookmarkDraft): Promise<void>;
  setPinned(userId: string, id: string, pinned: boolean): Promise<void>;
  setArchived(userId: string, id: string, isArchived: boolean): Promise<void>;
  recordVisit(userId: string, id: string): Promise<{ url: string }>;
  delete(userId: string, id: string): Promise<void>;
}
