"use client";

import type { BookmarkWithTags } from "../../types";
import { BookmarkCard } from "./bookmark-card";
import { BookmarkSort } from "./bookmark-sort";
import { useBookmarkList } from "../hooks/useBookmarkList";

interface BookmarkListProps {
  bookmarks: BookmarkWithTags[];
  archived: boolean;
  tagTitles: string[];
  q: string;
}

export function BookmarkList({ bookmarks, archived, tagTitles, q }: BookmarkListProps) {

  const { title } = useBookmarkList({ archived, tagTitles, q });

  return <>
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold">{title}</h1>
        <BookmarkSort />
      </div>
      {bookmarks.length === 0 ? (
        <p className="text-center text-muted-foreground">No bookmarks yet.</p>
      ) : (
        <ul className="grid gap-6 lg:gap-8 md:grid-cols-2 xl:grid-cols-3">
          {bookmarks.map((bookmark) => (
            <li key={bookmark.id}>
              <BookmarkCard bookmark={bookmark} />
            </li>
          ))}
        </ul>
      )}
    </div>
  </>
}
