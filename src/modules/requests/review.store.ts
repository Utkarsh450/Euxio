import { create } from 'zustand';
import { fetchWaiting } from './requests.api';
import type { WaitingRequest } from './requests.types';

interface ReviewState {
  /** Null while we wait for the first answer. */
  waiting: readonly WaitingRequest[] | null;
  failed: boolean;
  load: () => Promise<void>;
  remove: (slug: string) => void;
}

/** The page and the number in the menu show the same list. */
export const useReviewStore = create<ReviewState>()((set) => ({
  waiting: null,
  failed: false,
  load: async () => {
    set({ failed: false });
    try {
      set({ waiting: await fetchWaiting() });
    } catch {
      set({ failed: true });
    }
  },
  remove: (slug) =>
    set(({ waiting }) => ({ waiting: waiting?.filter((one) => one.slug !== slug) ?? null })),
}));
