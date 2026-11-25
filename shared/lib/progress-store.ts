import { create } from "zustand";

type ProgressStore = {
  /** Number of in-flight server calls or navigations. */
  count: number;
  start: () => void;
  done: () => void;
};

export const useProgressStore = create<ProgressStore>((set) => ({
  count: 0,
  start: () => set((state) => ({ count: state.count + 1 })),
  done: () => set((state) => ({ count: Math.max(0, state.count - 1) })),
}));

/** Marks the store busy until `task` settles. Safe to nest with overlapping work. */
export async function withProgress<T>(task: () => Promise<T>): Promise<T> {
  useProgressStore.getState().start();
  try {
    return await task();
  } finally {
    useProgressStore.getState().done();
  }
}
