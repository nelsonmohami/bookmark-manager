import type { Prisma } from "@/generated/prisma/client";
import type { SortOption } from "@/features/search/search-params";

/** Add a new sort option by adding an entry here. */
export const sortStrategies: Record<
  SortOption,
  Prisma.BookmarkOrderByWithRelationInput
> = {
  "recently-added": { createdAt: "desc" },
  "recently-visited": { lastVisited: { sort: "desc", nulls: "last" } },
  "most-visited": { visitCount: "desc" },
};
