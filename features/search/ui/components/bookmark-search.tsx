"use client";

import { SearchInput } from "@/shared/components/ui/search";
import { useBookmarkSearch } from "../hooks/useBookmarkSearch";

export function BookmarkSearch() {
  const { searchQuery, setSearchQuery } = useBookmarkSearch();

  return <SearchInput value={searchQuery} onValueChange={setSearchQuery} />;
}
