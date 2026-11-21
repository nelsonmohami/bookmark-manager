import { describe, expect, it } from "vitest";
import { isAllowedOrigin, parseOrigins } from "./allowed-origin";

const url = "http://localhost:3000/api/bookmarks";
const extension = "chrome-extension://abcdefghijklmnop";

describe("parseOrigins", () => {
  it("splits, trims and drops empty entries and trailing slashes", () => {
    expect(parseOrigins(` ${extension}/ , ,https://app.test`)).toEqual([
      extension,
      "https://app.test",
    ]);
    expect(parseOrigins(undefined)).toEqual([]);
  });
});

describe("isAllowedOrigin", () => {
  it("allows requests without an Origin header", () => {
    expect(isAllowedOrigin(null, url, [])).toBe(true);
  });

  it("allows same-origin requests", () => {
    expect(isAllowedOrigin("http://localhost:3000", url, [])).toBe(true);
  });

  it("allows listed origins", () => {
    expect(isAllowedOrigin(extension, url, [extension])).toBe(true);
  });

  it("rejects other origins", () => {
    expect(isAllowedOrigin("https://evil.test", url, [extension])).toBe(false);
    expect(isAllowedOrigin("chrome-extension://other", url, [extension])).toBe(false);
  });
});
