import { slugify } from "@/shared/lib/slugify";

/** Tags every new user starts with. Users can still add their own. */
export const DEFAULT_TAG_NAMES = [
  "Tools",
  "Reference",
  "Learning",
  "Articles",
  "Inspiration",
] as const;

export const defaultTagsFor = (userId: string) =>
  DEFAULT_TAG_NAMES.map((name) => ({ name, slug: slugify(name), userId }));
