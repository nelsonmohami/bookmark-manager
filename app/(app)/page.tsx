import { BookmarkList } from "@/features/bookmarks/ui/components/bookmark-list";
import { listBookmarks } from "@/features/bookmarks/queries";
import { parseSearchParams } from "@/features/search/search-params";
import { listTags } from "@/features/tags/queries";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseSearchParams(await searchParams);
  
  const [bookmarks, tags] = await Promise.all([
    listBookmarks(filters),
    listTags(),
  ]);

  const tagTitles = filters.tags.flatMap((slug) => {
    const tag = tags.find((item) => item.slug === slug);
    return tag ? [tag.name] : [];
  });

  return (
    <main className="flex flex-col flex-1 px-6 md:px-8 py-6 md:py-9 bg-secondary ">
      <div className="mx-auto w-full max-w-6xl">
        <BookmarkList
          bookmarks={bookmarks}
          archived={filters.archived}
          tagTitles={tagTitles}
          q={filters.q}
        />
      </div>
    </main>
  );
}
