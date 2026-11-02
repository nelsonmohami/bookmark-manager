import type { BookmarkWithTags } from "../types";
import { BookmarkCard } from "./bookmark-card";

export function BookmarkList({ bookmarks }: { bookmarks: BookmarkWithTags[] }) {
  if (bookmarks.length === 0) {
    return (
      <p className="text-center text-muted-foreground">No bookmarks yet.</p>
    );
  }

  return (
    <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {bookmarks.map((bookmark) => (
        <li key={bookmark.id} className="flex">
          <BookmarkCard bookmark={bookmark} />
        </li>
      ))}
    </ul>
  );
}
