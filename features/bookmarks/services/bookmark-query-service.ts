import type { BookmarkFilters } from "@/features/search/search-params";
import type { BookmarkReader } from "../domain/bookmark-repository";
import type { BookmarkWithTags } from "../types";

/** Read-only use cases; depends only on the reader interface. */
export class BookmarkQueryService {
  constructor(private readonly reader: BookmarkReader) {}

  list(userId: string, filters: BookmarkFilters): Promise<BookmarkWithTags[]> {
    return this.reader.list(userId, filters);
  }

  getById(userId: string, id: string): Promise<BookmarkWithTags | null> {
    return this.reader.findById(userId, id);
  }
}
