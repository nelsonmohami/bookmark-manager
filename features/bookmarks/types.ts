import type { Prisma } from "@/generated/prisma/client";

export type { ActionResult } from "@/shared/lib/action-result";

export type BookmarkWithTags = Prisma.BookmarkGetPayload<{
  include: { tags: true };
}>;
