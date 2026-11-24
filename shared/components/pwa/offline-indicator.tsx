"use client";

import { WifiSlashIcon } from "@phosphor-icons/react";
import { useOnlineStatus } from "@/shared/hooks/use-online-status";

export function OfflineIndicator() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg"
    >
      <WifiSlashIcon size={16} />
      You&apos;re offline. Showing saved data; changes are disabled.
    </div>
  );
}
