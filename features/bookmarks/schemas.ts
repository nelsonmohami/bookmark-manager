import { z } from "zod";

export const DESCRIPTION_MAX_LENGTH = 280;

export const NO_DESCRIPTION = "No description";

export const URL_MAX_LENGTH = 2048;

/**
 * Canonical form used for duplicate detection: lowercase host, no fragment,
 * no trailing slash (the root path keeps it), no default port.
 */
export function normalizeUrl(value: string): string {
  const url = new URL(value.trim());
  url.hash = "";
  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "");
  return url.pathname === "/" && !url.search ? url.origin : url.href;
}

const isHttpUrl = (value: string) => {
  try {
    const { protocol, username, password } = new URL(value);
    return (protocol === "http:" || protocol === "https:") && !username && !password;
  } catch {
    return false;
  }
};

export const bookmarkSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be at most 100 characters"),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .max(URL_MAX_LENGTH, `URL must be at most ${URL_MAX_LENGTH} characters`)
    .refine(isHttpUrl, "Enter a valid http(s) URL without credentials")
    .transform(normalizeUrl),
  description: z.string().trim().max(DESCRIPTION_MAX_LENGTH).optional().default(""),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(5, "Up to 5 tags")
    .default([]),
});

export const bookmarkIdSchema = z.string().min(1);

export type BookmarkInput = z.input<typeof bookmarkSchema>;
export type BookmarkData = z.output<typeof bookmarkSchema>;
