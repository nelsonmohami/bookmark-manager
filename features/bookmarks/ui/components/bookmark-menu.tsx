"use client";

import {
  ArchiveIcon,
  ArrowSquareOutIcon,
  CopyIcon,
  DotsThreeVerticalIcon,
  TrashIcon,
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
import { ConfirmDialog } from "@/shared/components/confirm-dialog";
import type { BookmarkWithTags } from "../../types";
import { useBookmarkMenu } from "../hooks/useBookmarkMenu";
import { cn } from "@/lib/utils";

export function BookmarkMenu({ bookmark }: { bookmark: BookmarkWithTags }) {
  const { pinned, isArchived } = bookmark;
  const { 
    isLoading, 
    handleVisit, 
    handleCopy, 
    handlePin, 
    handleArchive,
    handleDelete,
    confirming,
    setConfirming,
  } = useBookmarkMenu(bookmark);
 
  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="ml-auto h-8 w-8"
            aria-label="Bookmark actions"
            disabled={isLoading}
          />
        }
      >
        <DotsThreeVerticalIcon size={32} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-50">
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
        <DropdownMenuItem onClick={() => setConfirming("archive")}>
          <ArchiveIcon />
          {isArchived ? "Unarchive" : "Archive"}
        </DropdownMenuItem>
        {isArchived && (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirming("delete")}
          >
            <TrashIcon />
            Delete permanently
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>

    {/* Rendered outside the menu so it stays mounted after the menu closes. */}
    <ConfirmDialog
      open={confirming === "archive"}
      onOpenChange={(open) => !open && setConfirming(null)}
      title={isArchived ? "Unarchive bookmark?" : "Archive bookmark?"}
      description={
        isArchived
          ? `"${bookmark.title}" will be moved back to your bookmarks.`
          : `"${bookmark.title}" will be moved to your archive.`
      }
      confirmLabel={isArchived ? "Unarchive" : "Archive"}
      isLoading={isLoading}
      onConfirm={handleArchive}
    />
    
    <ConfirmDialog
      open={confirming === "delete"}
      onOpenChange={(open) => !open && setConfirming(null)}
      title="Delete permanently?"
      description={`"${bookmark.title}" will be deleted forever. This can't be undone.`}
      confirmLabel="Delete"
      variant="destructive"
      isLoading={isLoading}
      onConfirm={handleDelete}
    />
    </>
  );
}
