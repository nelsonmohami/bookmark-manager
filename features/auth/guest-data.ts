import "server-only";
import { prisma } from "@/lib/db";
import { slugify } from "@/shared/lib/slugify";
import { GUEST_MAX_AGE_DAYS } from "./guest-policy";
import seedData from "@/prisma/seed-data.json";

/** A short slice of the sample catalog, so a guest can see the app with data. */
const DEMO_BOOKMARKS = seedData.bookmarks.slice(0, 6);

export async function seedGuestBookmarks(userId: string) {
  for (const bookmark of DEMO_BOOKMARKS) {
    const { tags, createdAt, lastVisited } = bookmark;
    await prisma.bookmark.create({
      data: {
        title: bookmark.title,
        url: bookmark.url,
        favicon: bookmark.favicon,
        description: bookmark.description,
        pinned: bookmark.pinned,
        isArchived: bookmark.isArchived,
        visitCount: bookmark.visitCount,
        userId,
        createdAt: new Date(createdAt),
        lastVisited: lastVisited ? new Date(lastVisited) : null,
        tags: {
          connectOrCreate: tags.map((name) => ({
            where: { userId_slug: { userId, slug: slugify(name) } },
            create: { name, slug: slugify(name), userId },
          })),
        },
      },
    });
  }
}

/**
 * Moves a guest's bookmarks onto the account they just created or signed in to.
 * A URL the account already has is dropped. Tags are copied onto that account.
 * Runs before Better Auth deletes the guest, which cascades their leftover rows.
 */
export async function adoptGuestData(fromUserId: string, toUserId: string) {
  if (fromUserId === toUserId) return;

  const guestBookmarks = await prisma.bookmark.findMany({
    where: { userId: fromUserId },
    include: { tags: true },
  });

  for (const bookmark of guestBookmarks) {
    const clash = await prisma.bookmark.findFirst({
      where: { userId: toUserId, url: bookmark.url },
      select: { id: true },
    });
    if (clash) {
      await prisma.bookmark.delete({ where: { id: bookmark.id } });
      continue;
    }

    const tagIds: string[] = [];
    for (const tag of bookmark.tags) {
      const owned = await prisma.tag.upsert({
        where: { userId_slug: { userId: toUserId, slug: tag.slug } },
        create: { name: tag.name, slug: tag.slug, userId: toUserId },
        update: {},
        select: { id: true },
      });
      tagIds.push(owned.id);
    }

    await prisma.bookmark.update({
      where: { id: bookmark.id },
      data: {
        userId: toUserId,
        tags: { set: tagIds.map((id) => ({ id })) },
      },
    });
  }
}

/** Deletes guest accounts, and their bookmarks, that are older than GUEST_MAX_AGE_DAYS. */
export async function deleteStaleGuests() {
  const cutoff = new Date(Date.now() - GUEST_MAX_AGE_DAYS * 24 * 60 * 60 * 1000);
  await prisma.user.deleteMany({
    where: { isAnonymous: true, createdAt: { lt: cutoff } },
  });
}
