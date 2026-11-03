"use client";

import type { BookmarkWithTags } from "../../types";
import { BookmarkCard } from "./bookmark-card";
import { BookmarkSort } from "./bookmark-sort";

export function BookmarkList({ bookmarks }: { bookmarks: BookmarkWithTags[] }) {
  if (bookmarks.length === 0) {
    return (
      <p className="text-center text-muted-foreground">No bookmarks yet.</p>
    );
  }

  return <>
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bookmarks</h1>
        <BookmarkSort />
      </div>
      <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id} className="flex">
            <BookmarkCard bookmark={bookmark} />
          </li>
        ))}
      </ul>
    </div>
  </>
}
