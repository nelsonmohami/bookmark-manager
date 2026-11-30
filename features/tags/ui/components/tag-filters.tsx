"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useServerTransition } from "@/shared/hooks/use-server-transition";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  parseSearchParams,
  serializeSearchParams,
} from "@/features/search/search-params";
import type { TagWithCount } from "../../domain/tag-repository";

export function TagFilters({ tags }: { tags: TagWithCount[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useServerTransition();

  const filters = parseSearchParams(Object.fromEntries(searchParams));

  const toggle = (slug: string) => {
    const tags = filters.tags.includes(slug)
      ? filters.tags.filter((tag) => tag !== slug)
      : [...filters.tags, slug];
    const query = serializeSearchParams({ ...filters, tags });
    startTransition(() => {
      router.push(`${pathname}${query}`);
    });
  };

  if (tags.length === 0) return null;

  return (
    <ul className="flex flex-col gap-1">
      {tags.map((tag) => {
        const checked = filters.tags.includes(tag.slug);
        return (
          <li key={tag.id}>
            <button
              type="button"
              onClick={() => toggle(tag.slug)}
              disabled={isPending}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-50"
            >
              <Checkbox checked={checked} className="pointer-events-none" />
              <span className="flex-1 truncate text-left">{tag.name}</span>
              <span className="text-xs text-muted-foreground">{tag.count}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
