import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type ActiveFilters = {
  archived: boolean;
  /** Titles of the tags currently filtering the list, in selection order. */
  tagTitles: string[];
  /** Title search, matching the `q` query parameter. */
  q: string;
};

type FilterStore = ActiveFilters & {
  setActiveFilters: (filters: ActiveFilters) => void;
};

const initialFilters: ActiveFilters = { archived: false, tagTitles: [], q: "" };

export const useFilterStore = create<FilterStore>()(
  persist(
    (set) => ({
      ...initialFilters,
      setActiveFilters: (filters) => set(filters),
    }),
    {
      name: "bookmark-filters",
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ archived, tagTitles, q }) => ({ archived, tagTitles, q }),
    },
  ),
);

export function bookmarkListTitle(filters: ActiveFilters): string {
  const tags = filters.tagTitles.join(", ");
  if (filters.q && tags) return `Results for "${filters.q}" tagged: ${tags}`;
  if (filters.q) return `Results for: "${filters.q}"`;
  if (tags) return `Bookmarks tagged: ${tags}`;
  if (filters.archived) return "Archived bookmarks";
  return "All bookmarks";
}

/** True when the store already holds the filters the page resolved from the URL. */
export function filtersMatch(
  stored: ActiveFilters,
  next: ActiveFilters,
): boolean {
  return (
    stored.archived === next.archived &&
    stored.q === next.q &&
    stored.tagTitles.length === next.tagTitles.length &&
    stored.tagTitles.every((title, index) => title === next.tagTitles[index])
  );
}
