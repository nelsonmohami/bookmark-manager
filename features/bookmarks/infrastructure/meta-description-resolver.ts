import type { DescriptionResolver } from "../domain/description-resolver";

const TIMEOUT_MS = 4000;
const MAX_BYTES = 256 * 1024;

const PRIVATE_HOST =
  /^(localhost|.*\.local|.*\.internal|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1?\]?$|\[?f[cd])/i;

const decodeEntities = (value: string) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

/** Reads an attribute from a single <meta ...> tag. */
const attr = (tag: string, name: string) =>
  tag.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));

export function extractMetaDescription(html: string): string | null {
  const head = html.split(/<\/head>/i)[0] ?? html;
  const found: Record<string, string> = {};

  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (attr(tag, "name") ?? attr(tag, "property"))?.[1] ??
      (attr(tag, "name") ?? attr(tag, "property"))?.[2];
    const content = attr(tag, "content");
    const value = content?.[1] ?? content?.[2];
    if (key && value) found[key.toLowerCase()] ??= decodeEntities(value);
  }

  return found["description"] || found["og:description"] || found["twitter:description"] || null;
}

/** Fetches the page once at save time and reads its meta description. Never throws. */
export class MetaDescriptionResolver implements DescriptionResolver {
  async resolve(url: string): Promise<string | null> {
    try {
      const { hostname, protocol } = new URL(url);
      if (!/^https?:$/.test(protocol) || PRIVATE_HOST.test(hostname)) return null;

      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": "Mozilla/5.0 (compatible; BookmarkManager/1.0)", accept: "text/html" },
        redirect: "follow",
      });
      if (!response.ok || !response.body) return null;
      if (!(response.headers.get("content-type") ?? "").includes("html")) return null;

      // Read only the start of the document; meta tags live in <head>.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let html = "";
      let bytes = 0;
      while (bytes < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.length;
        html += decoder.decode(value, { stream: true });
        if (/<\/head>/i.test(html)) break;
      }
      await reader.cancel().catch(() => {});

      return extractMetaDescription(html);
    } catch {
      return null;
    }
  }
}
