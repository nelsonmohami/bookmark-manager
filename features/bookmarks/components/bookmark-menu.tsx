"use client";

import { useTransition } from "react";
import {
  ArchiveIcon,
  ArrowSquareOutIcon,
  CopyIcon,
  DotsThreeVerticalIcon,
  PushPinSimpleIcon,
  PushPinSimpleSlashIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { copyToClipboard } from "@/shared/lib/clipboard";
import { archiveBookmark, pinBookmark, visitBookmark } from "../actions";
import type { BookmarkWithTags } from "../types";

export function BookmarkMenu({ bookmark }: { bookmark: BookmarkWithTags }) {
  const { id, url, pinned, isArchived } = bookmark;
  const [isPending, startTransition] = useTransition();

  const handleVisit = () => {
    // Open synchronously so popup blockers allow it, then record the visit.
    window.open(url, "_blank", "noopener,noreferrer");
    startTransition(async () => {
      await visitBookmark(id);
    });
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(url);
    if (copied) toast.success("URL copied to clipboard");
    else toast.error("Couldn't copy the URL");
  };

  const handlePin = () => {
    startTransition(async () => {
      const result = await pinBookmark(id, !pinned);
      if (result.success) toast.success(pinned ? "Bookmark unpinned" : "Bookmark pinned");
      else toast.error(result.error);
    });
  };

  const handleArchive = () => {
    startTransition(async () => {
      const result = await archiveBookmark(id, !isArchived);
      if (result.success) toast.success(isArchived ? "Bookmark unarchived" : "Bookmark archived");
      else toast.error(result.error);
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="ml-auto"
            aria-label="Bookmark actions"
            disabled={isPending}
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
