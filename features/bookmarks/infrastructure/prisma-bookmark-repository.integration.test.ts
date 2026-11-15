import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { BookmarkFilters } from "@/features/search/search-params";
import { daysAgo, draft, seedBookmark } from "@/test/support/factories";
import { USER_A, USER_B } from "@/test/support/users";
import { PrismaBookmarkRepository } from "./prisma-bookmark-repository";

const repo = new PrismaBookmarkRepository(prisma);

const filters = (overrides: Partial<BookmarkFilters> = {}): BookmarkFilters => ({
  q: "",
  tags: [],
  sort: "recently-added",
  archived: false,
  ...overrides,
});

const titles = (items: { title: string }[]) => items.map((i) => i.title);

describe("PrismaBookmarkRepository", () => {
  describe("create and findById", () => {
    it("saves a bookmark with its tags and reads it back", async () => {
      const { id } = await repo.create(USER_A, draft("GitHub", ["Git", "Tools"]));

      const found = await repo.findById(USER_A, id);

      expect(found?.title).toBe("GitHub");
      expect(found?.pinned).toBe(false);
      expect(found?.visitCount).toBe(0);
      expect(found?.tags.map((t) => t.slug).sort()).toEqual(["git", "tools"]);
    });

    it("reuses an existing tag instead of creating a duplicate", async () => {
      await repo.create(USER_A, draft("One", ["Git"]));
      await repo.create(USER_A, draft("Two", ["Git"]));

      expect(await prisma.tag.count()).toBe(1);
    });

    it("returns null for an unknown id", async () => {
      expect(await repo.findById(USER_A, "missing")).toBeNull();
    });
  });

  describe("list: filtering", () => {
    it("separates archived from non-archived bookmarks", async () => {
      await seedBookmark({ title: "Active" });
      await seedBookmark({ title: "Old", isArchived: true });

      expect(titles(await repo.list(USER_A, filters()))).toEqual(["Active"]);
      expect(titles(await repo.list(USER_A, filters({ archived: true })))).toEqual(["Old"]);
    });

    it("searches titles regardless of case", async () => {
      await seedBookmark({ title: "React Docs" });
      await seedBookmark({ title: "Vue Guide" });

      expect(titles(await repo.list(USER_A, filters({ q: "react" })))).toEqual(["React Docs"]);
      expect(titles(await repo.list(USER_A, filters({ q: "GUIDE" })))).toEqual(["Vue Guide"]);
    });

    it("matches bookmarks that have ANY of the selected tags", async () => {
      await seedBookmark({ title: "A", tags: ["Git"] });
      await seedBookmark({ title: "B", tags: ["Tools"] });
      await seedBookmark({ title: "C", tags: ["Design"] });

      const result = await repo.list(USER_A, filters({ tags: ["git", "tools"] }));

      expect(titles(result).sort()).toEqual(["A", "B"]);
    });

    it("does not return the same bookmark twice when several tags match", async () => {
      await seedBookmark({ title: "A", tags: ["Git", "Tools"] });

      const result = await repo.list(USER_A, filters({ tags: ["git", "tools"] }));

      expect(result).toHaveLength(1);
    });

    it("combines search, tags and archived", async () => {
      await seedBookmark({ title: "React Docs", tags: ["Docs"] });
      await seedBookmark({ title: "React Blog", tags: ["Blog"] });
      await seedBookmark({ title: "React Old", tags: ["Docs"], isArchived: true });

      const result = await repo.list(USER_A, filters({ q: "react", tags: ["docs"] }));

      expect(titles(result)).toEqual(["React Docs"]);
    });
  });

  describe("list: sorting", () => {
    it("sorts by recently added, newest first", async () => {
      await seedBookmark({ title: "Old", createdAt: daysAgo(10) });
      await seedBookmark({ title: "New", createdAt: daysAgo(1) });
      await seedBookmark({ title: "Mid", createdAt: daysAgo(5) });

      const result = await repo.list(USER_A, filters({ sort: "recently-added" }));

      expect(titles(result)).toEqual(["New", "Mid", "Old"]);
    });

    it("sorts by most visited", async () => {
      await seedBookmark({ title: "Low", visitCount: 1 });
      await seedBookmark({ title: "High", visitCount: 50 });
      await seedBookmark({ title: "Mid", visitCount: 10 });

      const result = await repo.list(USER_A, filters({ sort: "most-visited" }));

      expect(titles(result)).toEqual(["High", "Mid", "Low"]);
    });

    it("sorts by recently visited and puts never-visited bookmarks last", async () => {
      await seedBookmark({ title: "Never", lastVisited: null });
      await seedBookmark({ title: "Yesterday", lastVisited: daysAgo(1) });
      await seedBookmark({ title: "LastWeek", lastVisited: daysAgo(7) });

      const result = await repo.list(USER_A, filters({ sort: "recently-visited" }));

      expect(titles(result)).toEqual(["Yesterday", "LastWeek", "Never"]);
    });

    it("keeps pinned bookmarks on top whatever the sort", async () => {
      await seedBookmark({ title: "PinnedOld", pinned: true, createdAt: daysAgo(30), visitCount: 0 });
      await seedBookmark({ title: "NewPopular", createdAt: daysAgo(1), visitCount: 99 });

      expect(titles(await repo.list(USER_A, filters({ sort: "recently-added" })))).toEqual([
        "PinnedOld",
        "NewPopular",
      ]);
      expect(titles(await repo.list(USER_A, filters({ sort: "most-visited" })))).toEqual([
        "PinnedOld",
        "NewPopular",
      ]);
    });
  });

  describe("update", () => {
    it("changes the fields and replaces the tags", async () => {
      const { id } = await repo.create(USER_A, draft("Old title", ["Git", "Tools"]));

      await repo.update(USER_A, id, draft("New title", ["Tools", "Design"]));

      const updated = await repo.findById(USER_A, id);
      expect(updated?.title).toBe("New title");
      expect(updated?.tags.map((t) => t.slug).sort()).toEqual(["design", "tools"]);
    });

    it("can remove all tags", async () => {
      const { id } = await repo.create(USER_A, draft("A", ["Git"]));

      await repo.update(USER_A, id, draft("A", []));

      expect((await repo.findById(USER_A, id))?.tags).toEqual([]);
    });

    it("throws NotFoundError for a missing bookmark", async () => {
      await expect(repo.update(USER_A, "missing", draft("X"))).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("flags and visits", () => {
    it("pins and archives", async () => {
      const { id } = await repo.create(USER_A, draft("A"));

      await repo.setPinned(USER_A, id, true);
      await repo.setArchived(USER_A, id, true);

      const found = await repo.findById(USER_A, id);
      expect(found?.pinned).toBe(true);
      expect(found?.isArchived).toBe(true);
    });

    it("records a visit: increments the count, sets lastVisited, returns the URL", async () => {
      const { id } = await repo.create(USER_A, draft("A"));

      const first = await repo.recordVisit(USER_A, id);
      await repo.recordVisit(USER_A, id);

      expect(first.url).toBe("https://example.com/a");
      const found = await repo.findById(USER_A, id);
      expect(found?.visitCount).toBe(2);
      expect(found?.lastVisited).toBeInstanceOf(Date);
    });

    it.each([
      ["setPinned", (id: string) => repo.setPinned(USER_A, id, true)],
      ["setArchived", (id: string) => repo.setArchived(USER_A, id, true)],
      ["recordVisit", (id: string) => repo.recordVisit(USER_A, id)],
      ["delete", (id: string) => repo.delete(USER_A, id)],
    ])("%s throws NotFoundError for a missing bookmark", async (_name, call) => {
      await expect(call("missing")).rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("delete", () => {
    it("removes the bookmark but keeps the shared tag", async () => {
      const { id } = await repo.create(USER_A, draft("A", ["Git"]));
      await repo.create(USER_A, draft("B", ["Git"]));

      await repo.delete(USER_A, id);

      expect(await repo.findById(USER_A, id)).toBeNull();
      expect(await prisma.bookmark.count()).toBe(1);
      expect(await prisma.tag.count()).toBe(1);
    });
  });

  describe("user isolation", () => {
    it("only lists and finds the user's own bookmarks", async () => {
      const { id } = await repo.create(USER_A, draft("Mine"));
      await repo.create(USER_B, draft("Theirs"));

      expect(titles(await repo.list(USER_A, filters()))).toEqual(["Mine"]);
      expect(await repo.findById(USER_B, id)).toBeNull();
    });

    it("lets two users save the same URL and use the same tag name", async () => {
      await repo.create(USER_A, draft("Same", ["Git"]));
      await repo.create(USER_B, draft("Same", ["Git"]));

      expect(await prisma.bookmark.count()).toBe(2);
      expect(await prisma.tag.count({ where: { userId: USER_A } })).toBe(1);
      expect(await prisma.tag.count({ where: { userId: USER_B } })).toBe(1);
    });

    it("rejects the same URL twice for one user", async () => {
      await repo.create(USER_A, draft("Dup"));
      await expect(repo.create(USER_A, draft("Dup"))).rejects.toBeInstanceOf(ValidationError);
    });

    it("cannot change or delete another user's bookmark", async () => {
      const { id } = await repo.create(USER_A, draft("Mine", ["Git"]));

      await expect(repo.update(USER_B, id, draft("Hacked"))).rejects.toBeInstanceOf(NotFoundError);
      await expect(repo.setPinned(USER_B, id, true)).rejects.toBeInstanceOf(NotFoundError);
      await expect(repo.setArchived(USER_B, id, true)).rejects.toBeInstanceOf(NotFoundError);
      await expect(repo.recordVisit(USER_B, id)).rejects.toBeInstanceOf(NotFoundError);
      await expect(repo.delete(USER_B, id)).rejects.toBeInstanceOf(NotFoundError);

      const found = await repo.findById(USER_A, id);
      expect(found).toMatchObject({ title: "Mine", pinned: false, isArchived: false, visitCount: 0 });
      expect(found?.tags).toHaveLength(1);
    });
  });
});
