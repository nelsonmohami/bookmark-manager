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
  const currentQuery = parseSearchParams(Object.fromEntries(searchParams)).q;
  const [searchQuery, setSearchQuery] = useState(currentQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const isFocusedRef = useRef(false);
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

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

  // Back/forward and filter clicks should fill the box from the URL. A search
  // that just loaded must not, or characters typed during debounce disappear.
  useEffect(() => {
    if (isFocusedRef.current) return;
    setSearchQuery(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    const nextQuery = searchQuery.trim();

    const timeout = setTimeout(() => {
      const filters = parseSearchParams(
        Object.fromEntries(searchParamsRef.current),
      );
      if (nextQuery === filters.q) return;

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
  }, [searchQuery, pathname, router, startTransition]);

  return {
    searchQuery,
    setSearchQuery,
    isSearching,
    inputRef,
    onFocus: () => {
      isFocusedRef.current = true;
    },
    onBlur: () => {
      isFocusedRef.current = false;
    },
  };
}
