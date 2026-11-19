import "server-only";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { BookmarkFilters } from "@/features/search/search-params";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import type {
  BookmarkDraft,
  BookmarkReader,
  BookmarkWriter,
} from "../domain/bookmark-repository";
import type { BookmarkWithTags } from "../types";
import { sortStrategies } from "./sort-strategies";

export const DUPLICATE_URL_MESSAGE = "This URL is already bookmarked";

const tagConnections = (tags: BookmarkDraft["tags"]) =>
  tags.map(({ name, slug }) => ({
    where: { slug },
    create: { name, slug },
  }));

export class PrismaBookmarkRepository implements BookmarkReader, BookmarkWriter {
  constructor(private readonly db: PrismaClient) {}

  findById(id: string): Promise<BookmarkWithTags | null> {
    return this.db.bookmark.findUnique({ where: { id }, include: { tags: true } });
  }

  findByUrl(url: string): Promise<BookmarkWithTags | null> {
    return this.db.bookmark.findFirst({ where: { url }, include: { tags: true } });
  }

  list(filters: BookmarkFilters): Promise<BookmarkWithTags[]> {
    const where: Prisma.BookmarkWhereInput = {
      isArchived: filters.archived,
      ...(filters.q && { title: { contains: filters.q, mode: "insensitive" } }),
      ...(filters.tags.length && {
        tags: { some: { slug: { in: filters.tags } } },
      }),
    };

    return this.db.bookmark.findMany({
      where,
      include: { tags: true },
      // Pinned bookmarks always stay on top, then the chosen sort applies.
      orderBy: [{ pinned: "desc" }, sortStrategies[filters.sort]],
    });
  }

  async create(draft: BookmarkDraft): Promise<{ id: string }> {
    const { id } = await this.guard(() =>
      this.db.bookmark.create({
        data: {
          title: draft.title,
          url: draft.url,
          description: draft.description,
          favicon: draft.favicon,
          tags: { connectOrCreate: tagConnections(draft.tags) },
        },
        select: { id: true },
      }),
    );
    return { id };
  }

  async update(id: string, draft: BookmarkDraft): Promise<void> {
    await this.guard(() =>
      this.db.$transaction([
        // Reset tags first, then attach the new set.
        this.db.bookmark.update({ where: { id }, data: { tags: { set: [] } } }),
        this.db.bookmark.update({
          where: { id },
          data: {
            title: draft.title,
            url: draft.url,
            description: draft.description,
            favicon: draft.favicon,
            tags: { connectOrCreate: tagConnections(draft.tags) },
          },
        }),
      ]),
    );
  }

  async setPinned(id: string, pinned: boolean): Promise<void> {
    await this.guard(() =>
      this.db.bookmark.update({ where: { id }, data: { pinned } }),
    );
  }

  async setArchived(id: string, isArchived: boolean): Promise<void> {
    await this.guard(() =>
      this.db.bookmark.update({ where: { id }, data: { isArchived } }),
    );
  }

  async recordVisit(id: string): Promise<{ url: string }> {
    return this.guard(() =>
      this.db.bookmark.update({
        where: { id },
        data: { visitCount: { increment: 1 }, lastVisited: new Date() },
        select: { url: true },
      }),
    );
  }

  async delete(id: string): Promise<void> {
    await this.guard(() => this.db.bookmark.delete({ where: { id } }));
  }

  /** Maps Prisma's "not found" and "unique violation" errors to domain errors. */
  private async guard<T>(run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundError("Bookmark");
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        // Race condition: another request saved the same URL first.
        throw new ValidationError({ url: [DUPLICATE_URL_MESSAGE] });
      }
      throw error;
    }
  }
}
