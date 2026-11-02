import "server-only";
import type { BookmarkFilters } from "@/features/search/search-params";
import { bookmarkQueryService } from "./container";

export const listBookmarks = (filters: BookmarkFilters) =>
  bookmarkQueryService.list(filters);

export const getBookmarkById = (id: string) => bookmarkQueryService.getById(id);
