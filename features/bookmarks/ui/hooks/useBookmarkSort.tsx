"use client";

import { parseSearchParams, serializeSearchParams, SortOption } from "@/features/search/search-params";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useServerTransition } from "@/shared/hooks/use-server-transition";

/** Keys must match `sortStrategies`, which applies the order in the query. */
export const SORT_LABELS: Record<SortOption, string> = {
    "recently-added": "Recently added",
    "recently-visited": "Recently visited",
    "most-visited": "Most visited",
};

export const useBookmarkSort = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isSorting, startTransition] = useServerTransition();

    const filters = parseSearchParams(Object.fromEntries(searchParams));

    const handleSort = (value: string) => {
        const query = serializeSearchParams({
            ...filters,
            sort: value as SortOption,
        });
        startTransition(() => {
            router.push(`${pathname}${query}`);
        });
    };

    return {
        isSorting,
        sort: filters.sort,
        handleSort,
    };
};