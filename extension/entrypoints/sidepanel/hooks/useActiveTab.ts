import { useEffect, useState } from 'react';
import { isBookmarkable, type ActiveTab } from '@/lib/tab';

/**
 * The focused window's active tab, or null when it isn't a web page. The side
 * panel stays open while the user switches tabs, so this follows tab changes
 * and navigations.
 */
export function useActiveTab() {
  const [tab, setTab] = useState<ActiveTab | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refresh = async () => {
      const [active] = await browser.tabs.query({ active: true, currentWindow: true });
      setTab(
        active?.id !== undefined && isBookmarkable(active.url)
          ? { id: active.id, title: active.title ?? '', url: active.url }
          : null,
      );
      setLoading(false);
    };

    const onUpdated = (_id: number, change: { url?: string; title?: string; status?: string }) => {
      if (change.url || change.title || change.status === 'complete') void refresh();
    };

    void refresh();
    browser.tabs.onActivated.addListener(refresh);
    browser.tabs.onUpdated.addListener(onUpdated);
    browser.windows.onFocusChanged.addListener(refresh);
    return () => {
      browser.tabs.onActivated.removeListener(refresh);
      browser.tabs.onUpdated.removeListener(onUpdated);
      browser.windows.onFocusChanged.removeListener(refresh);
    };
  }, []);

  return { tab, loading };
}
