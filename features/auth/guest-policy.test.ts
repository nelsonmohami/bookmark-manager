import { describe, expect, it } from "vitest";
import { GUEST_BOOKMARK_LIMIT, guestBookmarkLimitError } from "./guest-policy";

describe("guestBookmarkLimitError", () => {
  it("allows a guest under the limit", () => {
    expect(guestBookmarkLimitError(0)).toBeNull();
    expect(guestBookmarkLimitError(GUEST_BOOKMARK_LIMIT - 1)).toBeNull();
  });

  it("blocks a guest at the limit", () => {
    expect(guestBookmarkLimitError(GUEST_BOOKMARK_LIMIT)).toMatch(/Create an account/);
    expect(guestBookmarkLimitError(GUEST_BOOKMARK_LIMIT + 10)).toMatch(/50/);
  });
});
