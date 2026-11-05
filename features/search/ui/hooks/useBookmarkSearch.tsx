"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseSearchParams, serializeSearchParams } from "../../search-params";

const SEARCH_DELAY_MS = 300;

export const useBookmarkSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSearching, startTransition] = useTransition();
  const queryString = searchParams.toString();
  const currentQuery = parseSearchParams(Object.fromEntries(searchParams)).q;
  const [searchQuery, setSearchQuery] = useState(currentQuery);

  useEffect(() => {
    setSearchQuery(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    const nextQuery = searchQuery.trim();
    const filters = parseSearchParams(
      Object.fromEntries(new URLSearchParams(queryString)),
    );
    if (nextQuery === filters.q) return;

    const timeout = setTimeout(() => {
      // A new search replaces the tag selection.
      const query = serializeSearchParams({
        ...filters,
        q: nextQuery,
        tags: [],
      });
      startTransition(() => {
        router.replace(`${pathname}${query}`, { scroll: false });
      });
    }, SEARCH_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [searchQuery, queryString, pathname, router]);

  return {
    searchQuery,
    setSearchQuery,
    isSearching,
  };
}
