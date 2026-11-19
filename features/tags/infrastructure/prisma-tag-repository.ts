import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import type { TagReader, TagWithCount } from "../domain/tag-repository";

export class PrismaTagRepository implements TagReader {
  constructor(private readonly db: PrismaClient) {}

  async listWithCounts(userId: string, archived = false): Promise<TagWithCount[]> {
    const tags = await this.db.tag.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      include: {
        _count: { select: { bookmarks: { where: { isArchived: archived } } } },
      },
    });

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      count: tag._count.bookmarks,
    }));
  }
}
