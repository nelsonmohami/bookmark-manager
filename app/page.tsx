import { BookmarkList } from "@/features/bookmarks/ui/components/bookmark-list";
import { listBookmarks } from "@/features/bookmarks/queries";
import { parseSearchParams } from "@/features/search/search-params";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseSearchParams(await searchParams);
  const bookmarks = await listBookmarks(filters);

  return (
    <main className="flex flex-col flex-1 px-6 md:px-8 py-6 md:py-9 bg-neutral-100 dark:bg-neutral-900">
      <div className="mx-auto w-full max-w-6xl">
        <BookmarkList bookmarks={bookmarks} />
      </div>
    </main>
  );
}
