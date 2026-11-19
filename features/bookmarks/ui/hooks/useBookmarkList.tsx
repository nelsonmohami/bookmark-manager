import { useFilterStore, bookmarkListTitle, filtersMatch } from "@/features/search/filter-store";
import { useLayoutEffect } from "react";
import { useShallow } from "zustand/react/shallow";

interface UseBookmarkListProps {
    archived: boolean;
    tagTitles: string[];
    q: string;
}

export function useBookmarkList({ archived, tagTitles, q }: UseBookmarkListProps) {
    const setActiveFilters = useFilterStore((state) => state.setActiveFilters);
    
    const stored = useFilterStore(
      useShallow((state) => ({
        archived: state.archived,
        tagTitles: state.tagTitles,
        q: state.q,
      })),
    );
    
    const next = { archived, tagTitles, q };
    
    // Until the saved store matches this page, use the page filters so a reload
    // does not flash the default title before local storage is applied.
    const title = bookmarkListTitle(filtersMatch(stored, next) ? stored : next);
  
    useLayoutEffect(() => {
      let cancelled = false;
      // Read the saved filters, then keep the store aligned with the URL.
      void Promise.resolve(useFilterStore.persist.rehydrate()).then(() => {
        if (!cancelled) setActiveFilters({ archived, tagTitles, q });
      });
      return () => {
        cancelled = true;
      };
    }, [archived, tagTitles, q, setActiveFilters]);
    
    return {
        title,
    };
}