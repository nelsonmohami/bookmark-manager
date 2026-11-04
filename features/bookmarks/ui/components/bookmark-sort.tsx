"use client";

import { ArrowsDownUpIcon } from "@phosphor-icons/react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { SORT_OPTIONS } from "@/features/search/search-params";
import { SORT_LABELS, useBookmarkSort } from "../hooks/useBookmarkSort";


export function BookmarkSort() {
  const { isSorting, sort, handleSort } = useBookmarkSort();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className="bg-background dark:bg-secondary" disabled={isSorting} />}
      >
        <ArrowsDownUpIcon size={24} fill="currentColor" /> Sort by
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuRadioGroup value={sort} onValueChange={handleSort}>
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
