"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { PlusIcon } from "@phosphor-icons/react";
import { BookmarkFormDialog } from "./bookmark-form-dialog";

export const BookmarkCreate = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon className="w-4 h-4" />
        <span className="hidden md:block">Add Bookmark</span>
      </Button>
      <BookmarkFormDialog open={open} onOpenChange={setOpen} />
    </>
  );
};
