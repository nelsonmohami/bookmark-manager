import { describe, expect, it, vi } from "vitest";
import { checkGuestLimit, GUEST_BOOKMARK_LIMIT, guestBookmarkLimitError } from "./guest-policy";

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

describe("checkGuestLimit", () => {
  it("doesn't count bookmarks for real accounts", async () => {
    const count = vi.fn();
    expect(await checkGuestLimit({ id: "u1", isAnonymous: false }, count)).toBeNull();
    expect(count).not.toHaveBeenCalled();
  });

  it("blocks a guest at the limit", async () => {
    const count = vi.fn().mockResolvedValue(GUEST_BOOKMARK_LIMIT);
    expect(await checkGuestLimit({ id: "g1", isAnonymous: true }, count)).toMatch(/Create an account/);
    expect(count).toHaveBeenCalledWith("g1");
  });

  it("allows a guest under the limit", async () => {
    const count = vi.fn().mockResolvedValue(3);
    expect(await checkGuestLimit({ id: "g1", isAnonymous: true }, count)).toBeNull();
  });
});
