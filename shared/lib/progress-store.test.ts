import { afterEach, describe, expect, it } from "vitest";
import { useProgressStore, withProgress } from "./progress-store";

describe("progress-store", () => {
  afterEach(() => {
    useProgressStore.setState({ count: 0 });
  });

  it("counts overlapping work so the bar stays up until the last call finishes", () => {
    const { start, done } = useProgressStore.getState();
    start();
    start();
    expect(useProgressStore.getState().count).toBe(2);
    done();
    expect(useProgressStore.getState().count).toBe(1);
    done();
    expect(useProgressStore.getState().count).toBe(0);
  });

  it("does not go below zero when done is called extra times", () => {
    useProgressStore.getState().done();
    expect(useProgressStore.getState().count).toBe(0);
  });

  it("wraps an async task and clears even when it throws", async () => {
    await withProgress(async () => 1);
    expect(useProgressStore.getState().count).toBe(0);

    await expect(
      withProgress(async () => {
        throw new Error("failed");
      }),
    ).rejects.toThrow("failed");
    expect(useProgressStore.getState().count).toBe(0);
  });
});
