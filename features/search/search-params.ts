export const SORT_OPTIONS = [
  "recently-added",
  "recently-visited",
  "most-visited",
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];

export type BookmarkFilters = {
  q: string;
  tags: string[];
  sort: SortOption;
  archived: boolean;
};

export const DEFAULT_SORT: SortOption = "recently-added";

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/** Parse Next.js `searchParams` into typed filters. Tags: `?tags=git,tools`. */
export function parseSearchParams(params: RawParams): BookmarkFilters {
  const sort = first(params.sort);
  const tags = (Array.isArray(params.tags) ? params.tags : [params.tags])
    .flatMap((value) => (value ?? "").split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    q: first(params.q)?.trim() ?? "",
    tags: [...new Set(tags)],
    sort: SORT_OPTIONS.includes(sort as SortOption)
      ? (sort as SortOption)
      : DEFAULT_SORT,
    archived: first(params.archived) === "true",
  };
}

/** Serialize filters back to a query string, omitting default values. */
export function serializeSearchParams(filters: Partial<BookmarkFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.tags?.length) params.set("tags", filters.tags.join(","));
  if (filters.sort && filters.sort !== DEFAULT_SORT)
    params.set("sort", filters.sort);
  if (filters.archived) params.set("archived", "true");
  const query = params.toString();
  return query ? `?${query}` : "";
}
