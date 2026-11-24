import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline | Bookmark Manager" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">You&apos;re offline</h1>
      <p className="max-w-sm text-muted-foreground">
        This page isn&apos;t available offline yet. Bookmarks you&apos;ve already viewed
        will still load. Reconnect to see everything else.
      </p>
    </main>
  );
}
