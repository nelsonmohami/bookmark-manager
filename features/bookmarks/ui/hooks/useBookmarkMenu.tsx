import { copyToClipboard } from "@/shared/lib/clipboard";
import { useTransition } from "react";
import { toast } from "sonner";
import { visitBookmark, pinBookmark, archiveBookmark } from "../../actions";
import type { BookmarkWithTags } from "../../types";

export const useBookmarkMenu = (bookmark: BookmarkWithTags) => {
    const { id, url, pinned, isArchived } = bookmark;
    const [isLoading, startTransition] = useTransition();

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

      return {
        isLoading,
        handleVisit,
        handleCopy,
        handlePin,
        handleArchive,
      };
};