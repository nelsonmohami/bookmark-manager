import {
  ArchiveIcon,
  CopyIcon,
  PushPinSimpleIcon,
  PushPinSimpleSlashIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { copyToClipboard } from "@/shared/lib/clipboard";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { visitBookmark, pinBookmark, archiveBookmark, deleteBookmark } from "../../actions";
import { useOnlineStatus } from "@/shared/hooks/use-online-status";
import type { BookmarkWithTags } from "../../types";

export const useBookmarkMenu = (bookmark: BookmarkWithTags) => {
    const { id, url, pinned, isArchived } = bookmark;
    const [isLoading, startTransition] = useTransition();
    const online = useOnlineStatus();
    const [confirming, setConfirming] = useState<"archive" | "delete" | null>(null);

    const handleVisit = () => {
        // Open synchronously so popup blockers allow it, then record the visit.
        window.open(url, "_blank", "noopener,noreferrer");
        startTransition(async () => {
          await visitBookmark(id);
        });
      };
    
      const handleCopy = async () => {
        const copied = await copyToClipboard(url);
        if (copied) toast.success("URL copied to clipboard", { icon: <CopyIcon size={18}/> });
        else toast.error("Couldn't copy the URL");
      };
    
      const handlePin = () => {
        if (!online) return void toast.error("You're offline. Try again when you're back online.");
        startTransition(async () => {
          const result = await pinBookmark(id, !pinned);
          if (result.success) {
            const action = pinned ? 'unpinned' : 'pinned';
            const icon = pinned ? <PushPinSimpleSlashIcon size={18} /> : <PushPinSimpleIcon size={18} />;
            toast.success(`Bookmark ${action}`, { icon });
          }
          else toast.error(result.error);
        });
      };
    
      const handleArchive = () => {
        if (!online) return void toast.error("You're offline. Try again when you're back online.");
        startTransition(async () => {
          const result = await archiveBookmark(id, !isArchived);
          if (result.success) {
            const action = isArchived ? 'unarchived' : 'archived';
            const icon = isArchived ? <ArchiveIcon size={18} /> : <ArchiveIcon size={18} />;
            toast.success(`Bookmark ${action}`, { icon });
            setConfirming(null);
          } else toast.error(result.error);
        });
      };

      const handleDelete = () => {
        if (!online) return void toast.error("You're offline. Try again when you're back online.");
        startTransition(async () => {
          const result = await deleteBookmark(id);
          if (result.success) {
            toast.success("Bookmark deleted", { icon: <TrashIcon /> });
            setConfirming(null);
          } else toast.error(result.error);
        });
      };

      return {
        isLoading,
        online,
        handleVisit,
        handleCopy,
        handlePin,
        handleArchive,
        handleDelete,
        confirming,
        setConfirming,
      };
};