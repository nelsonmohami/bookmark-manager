"use server";

import { revalidatePath } from "next/cache";
import { toActionResult, type ActionResult } from "@/shared/lib/action-result";
import { bookmarkService } from "./container";
import type { BookmarkInput } from "./schemas";

/** Runs a use case and refreshes the page data when it succeeds. */
async function mutate<T>(run: () => Promise<T>): Promise<ActionResult<T>> {
  const result = await toActionResult(run);
  if (result.success) revalidatePath("/");
  return result;
}

export async function createBookmark(input: BookmarkInput) {
  return mutate(() => bookmarkService.create(input));
}

export async function updateBookmark(id: string, input: BookmarkInput) {
  return mutate(() => bookmarkService.update(id, input));
}

export async function pinBookmark(id: string, pinned: boolean) {
  return mutate(() => bookmarkService.pin(id, pinned));
}

export async function archiveBookmark(id: string, isArchived: boolean) {
  return mutate(() => bookmarkService.archive(id, isArchived));
}

/** Records a visit and returns the URL so the client can open it. */
export async function visitBookmark(id: string) {
  return mutate(() => bookmarkService.visit(id));
}

export async function deleteBookmark(id: string) {
  return mutate(() => bookmarkService.delete(id));
}
