import type { FaviconResolver } from "../domain/favicon-resolver";

/** Builds a favicon URL once at creation time; no network call is made here. */
export class GoogleFaviconResolver implements FaviconResolver {
  resolve(url: string): string | null {
    try {
      const { hostname } = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;
    } catch {
      return null;
    }
  }
}
