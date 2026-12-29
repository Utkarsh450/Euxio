import { createContext, use } from 'react';

/** A page with room gives the demo a place for its settings. In a small card there is none. */
export interface DemoPlace {
  settings: HTMLElement | null;
}

export const DemoPlaceContext = createContext<DemoPlace | null>(null);

/** Null in a small card. */
export const useDemoPlace = () => use(DemoPlaceContext);
