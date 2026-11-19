import { describe, expect, it } from "vitest";
import { bookmarkSchema, normalizeUrl } from "./schemas";

const valid = { title: "GitHub", url: "https://github.com" };

describe("bookmarkSchema", () => {
  it("accepts minimal input and applies defaults", () => {
    const result = bookmarkSchema.parse(valid);
    expect(result.description).toBe("");
    expect(result.tags).toEqual([]);
  });

  it("trims strings", () => {
    const result = bookmarkSchema.parse({ ...valid, title: "  GitHub  " });
    expect(result.title).toBe("GitHub");
  });

  it("rejects an empty title", () => {
    expect(bookmarkSchema.safeParse({ ...valid, title: " " }).success).toBe(false);
  });

  it.each(["not a url", "ftp://example.com", "javascript:alert(1)"])(
    "rejects invalid or non-http URL %j",
    (url) => {
      expect(bookmarkSchema.safeParse({ ...valid, url }).success).toBe(false);
    },
  );

  it("normalizes URLs for duplicate detection", () => {
    expect(normalizeUrl("HTTPS://GitHub.com/")).toBe("https://github.com");
    expect(normalizeUrl("https://github.com/a/b/#readme")).toBe("https://github.com/a/b");
    expect(normalizeUrl("https://github.com/?q=1")).toBe("https://github.com/?q=1");
    expect(bookmarkSchema.parse({ ...valid, url: " https://GitHub.com/ " }).url).toBe(
      "https://github.com",
    );
  });

  it("rejects URLs with credentials or that are too long", () => {
    expect(bookmarkSchema.safeParse({ ...valid, url: "https://user:pw@github.com" }).success).toBe(false);
    expect(
      bookmarkSchema.safeParse({ ...valid, url: `https://github.com/${"a".repeat(2050)}` }).success,
    ).toBe(false);
  });

  it("rejects more than 5 tags", () => {
    const tags = ["a", "b", "c", "d", "e", "f"];
    expect(bookmarkSchema.safeParse({ ...valid, tags }).success).toBe(false);
  });

  it("rejects an over-long description", () => {
    const description = "x".repeat(281);
    expect(bookmarkSchema.safeParse({ ...valid, description }).success).toBe(false);
  });
});
