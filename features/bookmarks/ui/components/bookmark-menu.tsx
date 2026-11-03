"use client";

import {
  ArchiveIcon,
  ArrowSquareOutIcon,
  CopyIcon,
  DotsThreeVerticalIcon,
  PushPinSimpleIcon,
  PushPinSimpleSlashIcon,
} from "@phosphor-icons/react";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import type { BookmarkWithTags } from "../../types";
import { useBookmarkMenu } from "../hooks/useBookmarkMenu";

export function BookmarkMenu({ bookmark }: { bookmark: BookmarkWithTags }) {
  const { pinned, isArchived } = bookmark;
  const { 
    isLoading, 
    handleVisit, 
    handleCopy, 
    handlePin, 
    handleArchive 
  } = useBookmarkMenu(bookmark);
 
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="ml-auto"
            aria-label="Bookmark actions"
            disabled={isLoading}
          />
        }
      >
        <DotsThreeVerticalIcon size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleVisit}>
          <ArrowSquareOutIcon />
          Visit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopy}>
          <CopyIcon />
          Copy URL
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePin}>
          {pinned ? <PushPinSimpleSlashIcon /> : <PushPinSimpleIcon />}
          {pinned ? "Unpin" : "Pin"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleArchive}>
          <ArchiveIcon />
          {isArchived ? "Unarchive" : "Archive"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
