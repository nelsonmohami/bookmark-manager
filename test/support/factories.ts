import { prisma } from "@/lib/db";

type SeedOptions = {
  title?: string;
  url?: string;
  tags?: string[];
  pinned?: boolean;
  isArchived?: boolean;
  visitCount?: number;
  createdAt?: Date;
  lastVisited?: Date | null;
};

/** Inserts a bookmark directly (bypassing the code under test) with explicit values. */
export function seedBookmark({ tags = [], title = "Untitled", ...rest }: SeedOptions = {}) {
  return prisma.bookmark.create({
    data: {
      title,
      url: `https://example.com/${title.toLowerCase().replace(/\s+/g, "-")}`,
      ...rest,
      tags: {
        connectOrCreate: tags.map((name) => ({
          where: { slug: name.toLowerCase() },
          create: { name, slug: name.toLowerCase() },
        })),
      },
    },
    include: { tags: true },
  });
}

/** A valid BookmarkDraft for calling repository write methods. */
export function draft(title: string, tagNames: string[] = []) {
  return {
    title,
    url: `https://example.com/${title.toLowerCase().replace(/\s+/g, "-")}`,
    description: null,
    favicon: null,
    tags: tagNames.map((name) => ({ name, slug: name.toLowerCase() })),
  };
}

/** Dates a known number of days ago, so sort tests are deterministic. */
export const daysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000);
