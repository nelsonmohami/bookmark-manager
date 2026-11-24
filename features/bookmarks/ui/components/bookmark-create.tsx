"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { PlusIcon } from "@phosphor-icons/react";
import { useOnlineStatus } from "@/shared/hooks/use-online-status";
import { BookmarkFormDialog } from "./bookmark-form-dialog";

export const BookmarkCreate = () => {
  const [open, setOpen] = useState(false);
  const online = useOnlineStatus();

  return (
    <>
      <Button disabled={!online} onClick={() => setOpen(true)}>
        <PlusIcon className="w-4 h-4" />
        <span className="hidden md:block">Add Bookmark</span>
      </Button>
      <BookmarkFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
};
