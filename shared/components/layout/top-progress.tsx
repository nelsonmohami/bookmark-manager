"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/shared/lib/progress-store";

/** Skip the bar for cached/prefetched hits that finish before this. */
const SHOW_DELAY_MS = 200;
const TRICKLE_MS = 250;
const COMPLETE_MS = 200;
const HIDE_MS = 180;

function isModifiedClick(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/** True for same-origin `<a>` clicks that will trigger an in-app navigation. */
function shouldTrackLinkClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || isModifiedClick(event)) {
    return false;
  }

  const anchor = (event.target as Element | null)?.closest?.("a");
  if (!anchor) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;

  const href = anchor.getAttribute("href");
  if (
    !href ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;
  if (
    url.pathname === window.location.pathname &&
    url.search === window.location.search
  ) {
    return false;
  }

  return true;
}

function TopProgressBar() {
  const count = useProgressStore((state) => state.count);
  const start = useProgressStore((state) => state.start);
  const done = useProgressStore((state) => state.done);
  const busy = count > 0;

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const navCount = useRef(0);

  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const shown = useRef(false);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    const beginNav = () => {
      navCount.current += 1;
      start();
    };
    const onClick = (event: MouseEvent) => {
      if (shouldTrackLinkClick(event)) beginNav();
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      while (navCount.current > 0) {
        navCount.current -= 1;
        done();
      }
    };
  }, [start, done]);

  useEffect(() => {
    if (navCount.current === 0) return;
    navCount.current -= 1;
    done();
  }, [pathname, query, done]);

  useEffect(() => {
    const trickle = () =>
      window.setInterval(() => {
        setWidth((current) =>
          current >= 92 ? current : current + Math.max(0.5, (92 - current) * 0.1),
        );
      }, TRICKLE_MS);

    if (busy) {
      window.clearTimeout(hideTimer.current);
      setFading(false);

      // Already on screen from a previous request: keep it going.
      if (shown.current) {
        setVisible(true);
        setWidth((current) => (current >= 100 ? 16 : current));
        const tick = trickle();
        return () => window.clearInterval(tick);
      }

      // Cached/prefetched work usually finishes in tens of ms. Wait before
      // painting so those hits never flash a bar.
      let tick = 0;
      const showTimer = window.setTimeout(() => {
        shown.current = true;
        setVisible(true);
        setWidth(16);
        tick = trickle();
      }, SHOW_DELAY_MS);
      return () => {
        window.clearTimeout(showTimer);
        window.clearInterval(tick);
      };
    }

    if (!shown.current) return;

    setWidth(100);
    setFading(true);
    hideTimer.current = window.setTimeout(() => {
      shown.current = false;
      setVisible(false);
      setFading(false);
      setWidth(0);
    }, COMPLETE_MS + HIDE_MS);
    return () => window.clearTimeout(hideTimer.current);
  }, [busy]);

  if (!visible && width === 0) return null;

  return (
    <div
      role="progressbar"
      aria-hidden={!visible || fading}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      aria-label="Page loading"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]",
        fading ? "opacity-0 transition-opacity duration-200" : "opacity-100",
      )}
    >
      <div
        className="h-full bg-primary shadow-[0_0_8px] shadow-primary transition-[width] duration-200 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/** Root-layout wrapper. `useSearchParams` needs a Suspense boundary. */
export function TopProgress() {
  return (
    <Suspense fallback={null}>
      <TopProgressBar />
    </Suspense>
  );
}
