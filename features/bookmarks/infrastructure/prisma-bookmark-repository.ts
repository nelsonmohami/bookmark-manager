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

/** Tags are per-user: connect to the user's own tag, or create it for them. */
const tagConnections = (userId: string, tags: BookmarkDraft["tags"]) =>
  tags.map(({ name, slug }) => ({
    where: { userId_slug: { userId, slug } },
    create: { name, slug, userId },
  }));

export class PrismaBookmarkRepository implements BookmarkReader, BookmarkWriter {
  constructor(private readonly db: PrismaClient) {}

  findById(userId: string, id: string): Promise<BookmarkWithTags | null> {
    return this.db.bookmark.findFirst({
      where: { id, userId },
      include: { tags: true },
    });
  }

  findByUrl(userId: string, url: string): Promise<BookmarkWithTags | null> {
    return this.db.bookmark.findFirst({
      where: { url, userId },
      include: { tags: true },
    });
  }

  list(userId: string, filters: BookmarkFilters): Promise<BookmarkWithTags[]> {
    const where: Prisma.BookmarkWhereInput = {
      userId,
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

  async create(userId: string, draft: BookmarkDraft): Promise<{ id: string }> {
    const { id } = await this.guard(() =>
      this.db.bookmark.create({
        data: {
          userId,
          title: draft.title,
          url: draft.url,
          description: draft.description,
          favicon: draft.favicon,
          tags: { connectOrCreate: tagConnections(userId, draft.tags) },
        },
        select: { id: true },
      }),
    );
    return { id };
  }

  async update(userId: string, id: string, draft: BookmarkDraft): Promise<void> {
    await this.guard(() =>
      this.db.$transaction([
        // Reset tags first, then attach the new set.
        this.db.bookmark.update({
          where: { id, userId },
          data: { tags: { set: [] } },
        }),
        this.db.bookmark.update({
          where: { id, userId },
          data: {
            title: draft.title,
            url: draft.url,
            description: draft.description,
            favicon: draft.favicon,
            tags: { connectOrCreate: tagConnections(userId, draft.tags) },
          },
        }),
      ]),
    );
  }

  async setPinned(userId: string, id: string, pinned: boolean): Promise<void> {
    await this.guard(() =>
      this.db.bookmark.update({ where: { id, userId }, data: { pinned } }),
    );
  }

  async setArchived(userId: string, id: string, isArchived: boolean): Promise<void> {
    await this.guard(() =>
      this.db.bookmark.update({ where: { id, userId }, data: { isArchived } }),
    );
  }

  async recordVisit(userId: string, id: string): Promise<{ url: string }> {
    return this.guard(() =>
      this.db.bookmark.update({
        where: { id, userId },
        data: { visitCount: { increment: 1 }, lastVisited: new Date() },
        select: { url: true },
      }),
    );
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.guard(() =>
      this.db.bookmark.delete({ where: { id, userId } }),
    );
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
