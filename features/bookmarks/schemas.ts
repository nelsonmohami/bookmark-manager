import { z } from "zod";

export const bookmarkSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .refine((value) => {
      try {
        const { protocol } = new URL(value);
        return protocol === "http:" || protocol === "https:";
      } catch {
        return false;
      }
    }, "Enter a valid http(s) URL"),
  description: z.string().trim().max(280).optional().default(""),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(5, "Up to 5 tags")
    .default([]),
});

export const bookmarkIdSchema = z.string().min(1);

export type BookmarkInput = z.input<typeof bookmarkSchema>;
export type BookmarkData = z.output<typeof bookmarkSchema>;
