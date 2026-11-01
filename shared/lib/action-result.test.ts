import { afterEach, describe, expect, it, vi } from "vitest";
import { toActionResult } from "./action-result";
import { NotFoundError, ValidationError } from "./errors";

describe("toActionResult", () => {
  afterEach(() => vi.restoreAllMocks());

  it("wraps a resolved value", async () => {
    expect(await toActionResult(async () => 42)).toEqual({
      success: true,
      data: 42,
    });
  });

  it("maps ValidationError with field errors", async () => {
    const result = await toActionResult(async () => {
      throw new ValidationError({ title: ["Title is required"] });
    });
    expect(result).toEqual({
      success: false,
      error: "Invalid input",
      fieldErrors: { title: ["Title is required"] },
    });
  });

  it("maps NotFoundError", async () => {
    const result = await toActionResult(async () => {
      throw new NotFoundError("Bookmark");
    });
    expect(result).toEqual({ success: false, error: "Bookmark not found" });
  });

  it("hides unexpected errors behind a generic message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await toActionResult(async () => {
      throw new Error("db password leaked");
    });
    expect(result).toEqual({
      success: false,
      error: "Something went wrong. Please try again.",
    });
  });
});
