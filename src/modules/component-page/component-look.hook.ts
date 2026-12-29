import { useState } from 'react';

export type Backdrop = 'dots' | 'grid' | 'glow' | 'plain';
export type StageTheme = 'page' | 'light' | 'dark';

export interface StageLook {
  backdrop: Backdrop;
  theme: StageTheme;
  /** How much of the width the component gets, in percent. */
  width: number;
}

const first: StageLook = { backdrop: 'dots', theme: 'page', width: 100 };

/** How the stage looks, and how often the component started again. */
export function useStageLook() {
  const [look, setLook] = useState(first);
  const [round, setRound] = useState(0);
  const restart = () => setRound((now) => now + 1);
  return {
    look,
    round,
    restart,
    change: (part: Partial<StageLook>) => setLook((now) => ({ ...now, ...part })),
    reset: () => {
      setLook(first);
      restart();
    },
  };
}

export type StageControl = ReturnType<typeof useStageLook>;
