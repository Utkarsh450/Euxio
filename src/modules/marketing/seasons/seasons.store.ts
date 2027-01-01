import { create } from 'zustand';

interface SeasonState {
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

export const useSeasonStore = create<SeasonState>()((set) => ({
  paused: false,
  setPaused: (paused) => set({ paused }),
}));
