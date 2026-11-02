import { describe, expect, it } from "vitest";
import { TagNormalizer } from "./tag-normalizer";

describe("TagNormalizer", () => {
  const normalizer = new TagNormalizer();

  it("adds slugs and keeps display names", () => {
    expect(normalizer.normalize(["Web Development"])).toEqual([
      { name: "Web Development", slug: "web-development" },
    ]);
  });

  it("dedupes by slug, keeping the first spelling", () => {
    expect(normalizer.normalize(["Git", "git", "GIT"])).toEqual([
      { name: "Git", slug: "git" },
    ]);
  });

  it("drops names that produce an empty slug", () => {
    expect(normalizer.normalize(["!!!", "Tools"])).toEqual([
      { name: "Tools", slug: "tools" },
    ]);
  });
});
