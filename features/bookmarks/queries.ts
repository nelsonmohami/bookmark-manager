import "server-only";
import { requireUser } from "@/lib/session";
import type { BookmarkFilters } from "@/features/search/search-params";
import { bookmarkQueryService } from "./container";

export const listBookmarks = async (filters: BookmarkFilters) => {
  const user = await requireUser();
  return bookmarkQueryService.list(user.id, filters);
};

export const getBookmarkById = async (id: string) => {
  const user = await requireUser();
  return bookmarkQueryService.getById(user.id, id);
};
