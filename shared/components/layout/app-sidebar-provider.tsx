"use client";

import { useState, useSyncExternalStore } from "react";
import { SidebarProvider } from "@/shared/components/ui/sidebar";

const LG_QUERY = "(min-width: 1024px)";

function subscribe(callback: () => void) {
  const mql = window.matchMedia(LG_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

// Keeps the sidebar always open from the `lg` breakpoint up.
export function AppSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const isLg = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(LG_QUERY).matches,
    () => true,
  );
  const [open, setOpen] = useState(true);

  return (
    <SidebarProvider open={isLg || open} onOpenChange={setOpen}>
      {children}
    </SidebarProvider>
  );
}
