import { slugify } from "@/shared/lib/slugify";
import type { TagDraft } from "./domain/tag-repository";

/** Turns raw tag names into unique, slugged drafts (first spelling wins). */
export class TagNormalizer {
  normalize(names: string[]): TagDraft[] {
    const bySlug = new Map<string, TagDraft>();
    for (const name of names) {
      const slug = slugify(name);
      if (slug && !bySlug.has(slug)) bySlug.set(slug, { name, slug });
    }
    return [...bySlug.values()];
  }
}
