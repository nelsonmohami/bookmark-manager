import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { seedBookmark } from "@/test/support/factories";
import { USER_A, USER_B } from "@/test/support/users";
import { PrismaTagRepository } from "./prisma-tag-repository";

const repo = new PrismaTagRepository(prisma);

describe("PrismaTagRepository.listWithCounts", () => {
  it("returns an empty list when there are no tags", async () => {
    expect(await repo.listWithCounts(USER_A)).toEqual([]);
  });

  it("counts bookmarks per tag, sorted by name", async () => {
    await seedBookmark({ title: "A", tags: ["Tools", "Git"] });
    await seedBookmark({ title: "B", tags: ["Git"] });

    const result = await repo.listWithCounts(USER_A);

    expect(result.map(({ name, slug, count }) => ({ name, slug, count }))).toEqual([
      { name: "Git", slug: "git", count: 2 },
      { name: "Tools", slug: "tools", count: 1 },
    ]);
  });

  it("does not count archived bookmarks", async () => {
    await seedBookmark({ title: "Active", tags: ["Git"] });
    await seedBookmark({ title: "Old", tags: ["Git"], isArchived: true });

    const [git] = await repo.listWithCounts(USER_A);

    expect(git.count).toBe(1);
  });

  it("still lists a tag whose bookmarks are all archived, with count 0", async () => {
    await seedBookmark({ title: "Old", tags: ["Git"], isArchived: true });

    const result = await repo.listWithCounts(USER_A);

    expect(result).toHaveLength(1);
    expect(result[0].count).toBe(0);
  });

  it("only lists the user's own tags", async () => {
    await seedBookmark({ title: "A", tags: ["Git"], userId: USER_A });
    await seedBookmark({ title: "B", tags: ["Design"], userId: USER_B });

    const result = await repo.listWithCounts(USER_A);

    expect(result.map((t) => t.slug)).toEqual(["git"]);
  });
});
