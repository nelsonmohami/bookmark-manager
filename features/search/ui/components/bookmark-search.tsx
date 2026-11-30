"use client";

import { SearchInput } from "@/shared/components/ui/search";
import { useBookmarkSearch } from "../hooks/useBookmarkSearch";

export function BookmarkSearch() {
  const { searchQuery, setSearchQuery, inputRef, onFocus, onBlur } =
    useBookmarkSearch();

  return (
    <SearchInput
      ref={inputRef}
      value={searchQuery}
      onValueChange={setSearchQuery}
      onFocus={onFocus}
      onBlur={onBlur}
    />
  );
}
