import { ThemeToggle } from "@/features/theme/components/theme-toggle";
import { SidebarTrigger } from "../ui/sidebar";
import { BookmarkSearch } from "@/features/search/ui/components/bookmark-search";
import { BookmarkCreate } from "@/features/bookmarks/ui/components/bookmark-create";

export function AppHeader() {
  return (
    <header className="sticky top-0 flex h-14 shrink-0 items-center gap-2 px-4 shadow border-b bg-background z-10">
      <SidebarTrigger className="lg:hidden"/>
      <BookmarkSearch />
      <div className="ml-auto flex gap-2">
        <BookmarkCreate />
        <ThemeToggle />
      </div>
    </header>
  );
}
