"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowsDownUpIcon } from "@phosphor-icons/react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  SORT_OPTIONS,
  parseSearchParams,
  serializeSearchParams,
  type SortOption,
} from "@/features/search/search-params";

/** Keys must match `sortStrategies`, which applies the order in the query. */
const SORT_LABELS: Record<SortOption, string> = {
  "recently-added": "Recently added",
  "recently-visited": "Recently visited",
  "most-visited": "Most visited",
};

export function BookmarkSort() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" disabled={isPending} />}
      >
        <ArrowsDownUpIcon size={24} fill="currentColor" /> Sort by
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuRadioGroup value={filters.sort} onValueChange={handleSort}>
          {SORT_OPTIONS.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {SORT_LABELS[option]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
