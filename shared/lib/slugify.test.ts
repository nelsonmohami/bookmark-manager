import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it.each([
    ["Git", "git"],
    ["Web Development", "web-development"],
    ["C++ / Tools", "c-tools"],
    ["  Spaced  Out  ", "spaced-out"],
    ["---dashes---", "dashes"],
  ])("converts %j to %j", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it("returns an empty string when nothing usable remains", () => {
    expect(slugify("!!!")).toBe("");
  });
});
