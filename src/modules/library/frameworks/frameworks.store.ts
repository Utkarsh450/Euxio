import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isFramework, type Framework } from './frameworks.content';

interface FrameworkState {
  framework: Framework;
  setFramework: (framework: Framework) => void;
}

/** People choose their framework once, and every page follows. */
export const useFrameworkStore = create<FrameworkState>()(
  persist(
    (set) => ({
      framework: 'react',
      setFramework: (framework) => set({ framework }),
    }),
    {
      name: 'framework',
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ framework }) => ({ framework }),
      merge: (saved, current) => {
        const framework =
          typeof saved === 'object' && saved !== null && 'framework' in saved
            ? saved.framework
            : undefined;
        return isFramework(framework) ? { ...current, framework } : current;
      },
    },
  ),
);
