import "server-only";
import { prisma } from "@/lib/db";
import { checkGuestLimit } from "./guest-policy";

/** The guest bookmark-limit error for this user, or null. */
export function guestLimitErrorFor(user: { id: string; isAnonymous?: boolean | null }) {
  return checkGuestLimit(user, (userId) =>
    prisma.bookmark.count({ where: { userId } }),
  );
}
