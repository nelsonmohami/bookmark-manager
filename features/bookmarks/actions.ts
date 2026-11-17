"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { guestBookmarkLimitError } from "@/features/auth/guest-policy";
import { requireUser } from "@/lib/session";
import { toActionResult, type ActionResult } from "@/shared/lib/action-result";
import { bookmarkService } from "./container";
import type { BookmarkInput } from "./schemas";

/**
 * Checks the user is signed in, runs a use case for them, and refreshes the
 * page data when it succeeds. Server actions are public endpoints, so every
 * action goes through here.
 */
async function mutate<T>(
  run: (userId: string) => Promise<T>,
): Promise<ActionResult<T>> {
  const user = await requireUser();
  const result = await toActionResult(() => run(user.id));
  if (result.success) revalidatePath("/");
  return result;
}

export async function createBookmark(input: BookmarkInput) {
  const user = await requireUser();
  if (user.isAnonymous) {
    const count = await prisma.bookmark.count({ where: { userId: user.id } });
    const error = guestBookmarkLimitError(count);
    if (error) return { success: false as const, error };
  }
  return mutate((userId) => bookmarkService.create(userId, input));
}

export async function updateBookmark(id: string, input: BookmarkInput) {
  return mutate((userId) => bookmarkService.update(userId, id, input));
}

export async function pinBookmark(id: string, pinned: boolean) {
  return mutate((userId) => bookmarkService.pin(userId, id, pinned));
}

export async function archiveBookmark(id: string, isArchived: boolean) {
  return mutate((userId) => bookmarkService.archive(userId, id, isArchived));
}

/** Records a visit and returns the URL so the client can open it. */
export async function visitBookmark(id: string) {
  return mutate((userId) => bookmarkService.visit(userId, id));
}

export async function deleteBookmark(id: string) {
  return mutate((userId) => bookmarkService.delete(userId, id));
}
