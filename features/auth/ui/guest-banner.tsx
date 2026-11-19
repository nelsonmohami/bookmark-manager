import Link from "next/link";
import { getSession } from "@/lib/session";

/** Shown while the signed-in user is a guest. Guests are authenticated, so data stays per-user. */
export async function GuestBanner() {
  const session = await getSession();
  if (!session?.user.isAnonymous) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted px-4 py-2 text-sm">
      <p>You&apos;re browsing as a guest. These bookmarks are deleted after 7 days.</p>
      <Link href="/signup" className="font-medium underline-offset-4 hover:underline">
        Create an account to keep them
      </Link>
    </div>
  );
}
