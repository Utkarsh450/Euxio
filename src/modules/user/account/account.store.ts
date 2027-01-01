import { create } from 'zustand';
import { endSession, fetchUser } from './account.api';
import { writeHint } from './account.hint';
import type { AccountState } from './account.types';

export const useAccountStore = create<AccountState>()((set) => ({
  status: 'out',
  user: null,
  unreachable: false,
  problem: null,
  loginOpen: false,
  check: async () => {
    set({ status: 'checking', unreachable: false });
    try {
      const user = await fetchUser();
      writeHint(user !== null);
      set({ user, status: user ? 'in' : 'out' });
    } catch {
      // The hint stays, so the next page tries again.
      set({ user: null, status: 'out', unreachable: true });
    }
  },
  logOut: async () => {
    try {
      await endSession();
      writeHint(false);
      set({ user: null, status: 'out', problem: null });
    } catch {
      set({ problem: 'logout' });
    }
  },
  setProblem: (problem) => set({ problem }),
  // What went wrong before has nothing to do with the next try.
  setLoginOpen: (loginOpen) => set({ loginOpen, problem: null }),
}));
