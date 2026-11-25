"use client";

import { useEffect, useTransition } from "react";
import { useProgressStore } from "@/shared/lib/progress-store";

/**
 * Like `useTransition`, but also drives the top progress bar while the
 * transition (server action, filter navigation, refresh) is pending.
 */
export function useServerTransition() {
  const [isPending, startTransition] = useTransition();
  const start = useProgressStore((state) => state.start);
  const done = useProgressStore((state) => state.done);

  useEffect(() => {
    if (!isPending) return;
    start();
    return () => {
      done();
    };
  }, [isPending, start, done]);

  return [isPending, startTransition] as const;
}
