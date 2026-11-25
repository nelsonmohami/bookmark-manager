"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { parseSearchParams, serializeSearchParams } from "../../search-params";

const SEARCH_DELAY_MS = 300;

export const useBookmarkSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSearching, startTransition] = useServerTransition();
  const queryString = searchParams.toString();
  const currentQuery = parseSearchParams(Object.fromEntries(searchParams)).q;
  const [searchQuery, setSearchQuery] = useState(currentQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
    inputRef,
  };
}
