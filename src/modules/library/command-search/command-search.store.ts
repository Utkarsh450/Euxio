import { create } from 'zustand';
import type { CommandSearchState } from './command-search.types';

export const useCommandSearchStore = create<CommandSearchState>()((set) => ({
  open: false,
  session: 0,
  setOpen: (open) =>
    set((state) => ({ open, session: open && !state.open ? state.session + 1 : state.session })),
}));
