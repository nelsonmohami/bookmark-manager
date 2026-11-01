import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { seedBookmark } from "@/test/support/factories";
import { PrismaTagRepository } from "./prisma-tag-repository";

const repo = new PrismaTagRepository(prisma);

describe("PrismaTagRepository.listWithCounts", () => {
  it("returns an empty list when there are no tags", async () => {
    expect(await repo.listWithCounts()).toEqual([]);
  });

  it("counts bookmarks per tag, sorted by name", async () => {
    await seedBookmark({ title: "A", tags: ["Tools", "Git"] });
    await seedBookmark({ title: "B", tags: ["Git"] });

    const result = await repo.listWithCounts();

    expect(result.map(({ name, slug, count }) => ({ name, slug, count }))).toEqual([
      { name: "Git", slug: "git", count: 2 },
      { name: "Tools", slug: "tools", count: 1 },
    ]);
  });

  it("does not count archived bookmarks", async () => {
    await seedBookmark({ title: "Active", tags: ["Git"] });
    await seedBookmark({ title: "Old", tags: ["Git"], isArchived: true });

    const [git] = await repo.listWithCounts();

    expect(git.count).toBe(1);
  });

  it("still lists a tag whose bookmarks are all archived, with count 0", async () => {
    await seedBookmark({ title: "Old", tags: ["Git"], isArchived: true });

    const result = await repo.listWithCounts();

    expect(result).toHaveLength(1);
    expect(result[0].count).toBe(0);
  });
});
