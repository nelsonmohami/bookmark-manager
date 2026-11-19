import { beforeEach, describe, expect, it } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import { TagNormalizer } from "@/features/tags/tag-normalizer";
import type { BookmarkFilters } from "@/features/search/search-params";
import type {
  BookmarkDraft,
  BookmarkReader,
  BookmarkWriter,
} from "../domain/bookmark-repository";
import type { DescriptionResolver } from "../domain/description-resolver";
import type { FaviconResolver } from "../domain/favicon-resolver";
import type { BookmarkWithTags } from "../types";
import { BookmarkQueryService } from "./bookmark-query-service";
import { BookmarkService } from "./bookmark-service";

const USER = "user-1";
const OTHER_USER = "user-2";

/** In-memory implementation: proves the service only depends on the interfaces. */
class InMemoryBookmarkRepository implements BookmarkReader, BookmarkWriter {
  items = new Map<string, BookmarkWithTags>();
  private owners = new Map<string, string>();
  private next = 1;

  async findById(userId: string, id: string) {
    return this.owned(userId, id) ? this.items.get(id)! : null;
  }

  async findByUrl(userId: string, url: string) {
    return (
      [...this.items.values()].find(
        (b) => b.url === url && this.owners.get(b.id) === userId,
      ) ?? null
    );
  }

  async list(userId: string, filters: BookmarkFilters) {
    return [...this.items.values()].filter(
      (b) => this.owners.get(b.id) === userId && b.isArchived === filters.archived,
    );
  }

  async create(userId: string, draft: BookmarkDraft) {
    const id = `bm-${this.next++}`;
    this.owners.set(id, userId);
    this.items.set(id, {
      id,
      userId,
      title: draft.title,
      url: draft.url,
      description: draft.description,
      favicon: draft.favicon,
      pinned: false,
      isArchived: false,
      visitCount: 0,
      createdAt: new Date(),
      lastVisited: null,
      tags: draft.tags.map((t) => ({ id: t.slug, userId, ...t })),
    });
    return { id };
  }

  async update(userId: string, id: string, draft: BookmarkDraft) {
    const current = this.require(userId, id);
    this.items.set(id, {
      ...current,
      ...draft,
      tags: draft.tags.map((t) => ({ id: t.slug, userId, ...t })),
    });
  }

  async setPinned(userId: string, id: string, pinned: boolean) {
    this.items.set(id, { ...this.require(userId, id), pinned });
  }

  async setArchived(userId: string, id: string, isArchived: boolean) {
    this.items.set(id, { ...this.require(userId, id), isArchived });
  }

  async recordVisit(userId: string, id: string) {
    const current = this.require(userId, id);
    this.items.set(id, {
      ...current,
      visitCount: current.visitCount + 1,
      lastVisited: new Date(),
    });
    return { url: current.url };
  }

  async delete(userId: string, id: string) {
    this.require(userId, id);
    this.items.delete(id);
  }

  private owned(userId: string, id: string) {
    return this.items.has(id) && this.owners.get(id) === userId;
  }

  private require(userId: string, id: string) {
    if (!this.owned(userId, id)) throw new NotFoundError("Bookmark");
    return this.items.get(id)!;
  }
}

class FakeFaviconResolver implements FaviconResolver {
  resolve(url: string) {
    return `favicon:${new URL(url).hostname}`;
  }
}

const input = {
  title: "GitHub",
  url: "https://github.com",
  description: "Code hosting",
  tags: ["Git", "git", "Tools"],
};

class FakeDescriptionResolver implements DescriptionResolver {
  value: string | null = null;
  async resolve() {
    return this.value;
  }
}

describe("BookmarkService", () => {
  let repo: InMemoryBookmarkRepository;
  let service: BookmarkService;
  let descriptions: FakeDescriptionResolver;

  beforeEach(() => {
    repo = new InMemoryBookmarkRepository();
    descriptions = new FakeDescriptionResolver();
    service = new BookmarkService(
      repo,
      repo,
      new FakeFaviconResolver(),
      new TagNormalizer(),
      descriptions,
    );
  });

  describe("update url uniqueness", () => {
    it("allows saving a bookmark with its own URL", async () => {
      const { id } = await service.create(USER, input);
      await expect(service.update(USER, id, { ...input, title: "New" })).resolves.toBeUndefined();
    });

    it("rejects changing the URL to another bookmark's URL", async () => {
      await service.create(USER, input);
      const { id } = await service.create(USER, { ...input, url: "https://example.com" });
      await expect(
        service.update(USER, id, { ...input, url: "https://github.com" }),
      ).rejects.toBeInstanceOf(ValidationError);
    });
  });

  describe("create", () => {
    it("stores a validated bookmark with favicon and deduped tags", async () => {
      const { id } = await service.create(USER, input);
      const saved = repo.items.get(id)!;

      expect(saved.favicon).toBe("favicon:github.com");
      expect(saved.tags.map((t) => t.slug)).toEqual(["git", "tools"]);
      expect(saved.pinned).toBe(false);
      expect(saved.visitCount).toBe(0);
    });

    it("rejects a duplicate URL, even with a different format", async () => {
      await service.create(USER, input);
      for (const url of ["https://github.com", "HTTPS://GitHub.com/", "https://github.com/#top"]) {
        await expect(service.create(USER, { ...input, url })).rejects.toMatchObject({
          fieldErrors: { url: [expect.stringContaining("already bookmarked")] },
        });
      }
      expect(repo.items.size).toBe(1);
    });

    it("uses the site's meta description when none is given", async () => {
      descriptions.value = "From the site";
      const { id } = await service.create(USER, { ...input, description: "" });
      expect(repo.items.get(id)!.description).toBe("From the site");
    });

    it("falls back to 'No description' when nothing can be resolved", async () => {
      const { id } = await service.create(USER, { ...input, description: "" });
      expect(repo.items.get(id)!.description).toBe("No description");
    });

    it("throws ValidationError with field errors for bad input", async () => {
      const error = await service
        .create(USER, { ...input, title: "", url: "nope" })
        .catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(Object.keys(error.fieldErrors)).toEqual(
        expect.arrayContaining(["title", "url"]),
      );
      expect(repo.items.size).toBe(0);
    });
  });

  describe("update", () => {
    it("keeps the stored favicon when the URL is unchanged", async () => {
      const { id } = await service.create(USER, input);
      repo.items.get(id)!.favicon = "custom-icon";

      await service.update(USER, id, { ...input, title: "Renamed" });

      const saved = repo.items.get(id)!;
      expect(saved.title).toBe("Renamed");
      expect(saved.favicon).toBe("custom-icon");
    });

    it("re-resolves the favicon when the URL changes", async () => {
      const { id } = await service.create(USER, input);
      await service.update(USER, id, { ...input, url: "https://gitlab.com" });
      expect(repo.items.get(id)!.favicon).toBe("favicon:gitlab.com");
    });

    it("throws NotFoundError for a missing bookmark", async () => {
      await expect(service.update(USER, "missing", input)).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });

    it("validates before writing", async () => {
      const { id } = await service.create(USER, input);
      await expect(
        service.update(USER, id, { ...input, url: "bad" }),
      ).rejects.toBeInstanceOf(ValidationError);
      expect(repo.items.get(id)!.url).toBe(input.url);
    });
  });

  describe("user isolation", () => {
    it("lets two users bookmark the same URL", async () => {
      await service.create(USER, input);
      await expect(service.create(OTHER_USER, input)).resolves.toBeDefined();
    });

    it("treats another user's bookmark as missing", async () => {
      const { id } = await service.create(USER, input);

      await expect(service.update(OTHER_USER, id, input)).rejects.toBeInstanceOf(NotFoundError);
      await expect(service.pin(OTHER_USER, id, true)).rejects.toBeInstanceOf(NotFoundError);
      await expect(service.archive(OTHER_USER, id, true)).rejects.toBeInstanceOf(NotFoundError);
      await expect(service.visit(OTHER_USER, id)).rejects.toBeInstanceOf(NotFoundError);
      await expect(service.delete(OTHER_USER, id)).rejects.toBeInstanceOf(NotFoundError);
      expect(repo.items.get(id)).toMatchObject({ pinned: false, isArchived: false });
    });
  });

  it("pins and unpins", async () => {
    const { id } = await service.create(USER, input);
    await service.pin(USER, id, true);
    expect(repo.items.get(id)!.pinned).toBe(true);
    await service.pin(USER, id, false);
    expect(repo.items.get(id)!.pinned).toBe(false);
  });

  it("archives and restores", async () => {
    const { id } = await service.create(USER, input);
    await service.archive(USER, id, true);
    expect(repo.items.get(id)!.isArchived).toBe(true);
    await service.archive(USER, id, false);
    expect(repo.items.get(id)!.isArchived).toBe(false);
  });

  it("records visits and returns the URL", async () => {
    const { id } = await service.create(USER, input);
    expect(await service.visit(USER, id)).toEqual({ url: input.url });
    await service.visit(USER, id);

    const saved = repo.items.get(id)!;
    expect(saved.visitCount).toBe(2);
    expect(saved.lastVisited).toBeInstanceOf(Date);
  });

  it("deletes a bookmark", async () => {
    const { id } = await service.create(USER, input);
    await service.delete(USER, id);
    expect(repo.items.has(id)).toBe(false);
  });

  it.each(["pin", "archive", "visit", "delete"] as const)(
    "%s throws NotFoundError for an empty id",
    async (method) => {
      const call =
        method === "pin" || method === "archive"
          ? () => service[method](USER, "", true)
          : () => service[method](USER, "");
      await expect(call()).rejects.toBeInstanceOf(NotFoundError);
    },
  );
});

describe("BookmarkQueryService", () => {
  it("delegates to the reader", async () => {
    const repo = new InMemoryBookmarkRepository();
    const writer = new BookmarkService(
      repo,
      repo,
      new FakeFaviconResolver(),
      new TagNormalizer(),
      new FakeDescriptionResolver(),
    );
    const queries = new BookmarkQueryService(repo);

    const { id } = await writer.create(USER, input);
    await writer.archive(USER, id, true);

    const filters: BookmarkFilters = {
      q: "",
      tags: [],
      sort: "recently-added",
      archived: true,
    };
    expect(await queries.list(USER, filters)).toHaveLength(1);
    expect(await queries.list(USER, { ...filters, archived: false })).toHaveLength(0);
    expect((await queries.getById(USER, id))?.title).toBe("GitHub");
    expect(await queries.getById(USER, "missing")).toBeNull();
  });
});
