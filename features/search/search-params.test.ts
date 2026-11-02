import { describe, expect, it } from "vitest";
import { parseSearchParams, serializeSearchParams } from "./search-params";

describe("parseSearchParams", () => {
  it("returns defaults for empty params", () => {
    expect(parseSearchParams({})).toEqual({
      q: "",
      tags: [],
      sort: "recently-added",
      archived: false,
    });
  });

  it("parses comma-separated and repeated tags, deduplicated", () => {
    expect(parseSearchParams({ tags: "git, tools" }).tags).toEqual([
      "git",
      "tools",
    ]);
    expect(parseSearchParams({ tags: ["git", "tools,git"] }).tags).toEqual([
      "git",
      "tools",
    ]);
  });

  it("accepts valid sorts and falls back on invalid ones", () => {
    expect(parseSearchParams({ sort: "most-visited" }).sort).toBe(
      "most-visited",
    );
    expect(parseSearchParams({ sort: "nonsense" }).sort).toBe("recently-added");
  });

  it("trims q and reads archived", () => {
    const parsed = parseSearchParams({ q: "  react ", archived: "true" });
    expect(parsed.q).toBe("react");
    expect(parsed.archived).toBe(true);
  });
});

describe("serializeSearchParams", () => {
  it("omits default values", () => {
    expect(serializeSearchParams({ sort: "recently-added", tags: [] })).toBe("");
  });

  it("round-trips non-default filters", () => {
    const filters = {
      q: "react",
      tags: ["git", "tools"],
      sort: "most-visited" as const,
      archived: true,
    };
    expect(parseSearchParams(Object.fromEntries(
      new URLSearchParams(serializeSearchParams(filters)),
    ))).toEqual(filters);
  });
});
