"use client";

import { useEffect, useState } from "react";
import { SidebarProvider } from "@/shared/components/ui/sidebar";

const LG_QUERY = "(min-width: 1024px)";

/**
 * Keeps the sidebar open from the `lg` breakpoint up.
 * The first render matches the server (open). The viewport is applied after
 * mount so a narrow window doesn't change the tree during hydration.
 */
export function AppSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const [isLg, setIsLg] = useState(true);

  useEffect(() => {
    const mql = window.matchMedia(LG_QUERY);
    const sync = () => setIsLg(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  return (
    <SidebarProvider open={isLg || open} onOpenChange={setOpen}>
      {children}
    </SidebarProvider>
  );
}
