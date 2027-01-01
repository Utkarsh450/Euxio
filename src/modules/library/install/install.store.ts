import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PackageManager } from './install.types';

export const managers = ['npm', 'pnpm', 'yarn', 'bun'] as const;

interface ManagerState {
  manager: PackageManager;
  setManager: (manager: PackageManager) => void;
}

/** People choose their package manager once, and every command follows. */
export const useManagerStore = create<ManagerState>()(
  persist((set) => ({ manager: 'npm', setManager: (manager) => set({ manager }) }), {
    name: 'package-manager',
    storage: createJSONStorage(() => window.localStorage),
    partialize: ({ manager }) => ({ manager }),
    merge: (saved, current) => {
      const name =
        typeof saved === 'object' && saved !== null && 'manager' in saved ? saved.manager : null;
      return { ...current, manager: managers.find((one) => one === name) ?? current.manager };
    },
  }),
);
