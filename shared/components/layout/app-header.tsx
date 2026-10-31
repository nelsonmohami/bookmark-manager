import { ThemeToggle } from "@/features/theme/components/theme-toggle";
import { SidebarTrigger } from "../ui/sidebar";
import { SearchInput } from "../ui/search";

export function AppHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-4 shadow border-b">
      <SidebarTrigger className="lg:hidden"/>
      <SearchInput />
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
