import { BookmarkIcon } from "@phosphor-icons/react/ssr";
import { ThemeToggle } from "@/features/theme/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <main className="w-full flex flex-col items-center justify-center gap-4">
        <div className="flex items-center justify-center">
            <BookmarkIcon size={24} className="text-primary" />
          <h1 className="text-2xl font-bold text-center">
            <span className="text-primary">Bookmark</span> Manager
          </h1>
        </div>
        <h2 className="text-center">Under construction 🚧</h2>
        <ThemeToggle />
      </main>
    </div>
  );
}
