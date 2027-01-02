import type { ComponentPropsWithRef } from 'react';

export interface PlanetPicture {
  /** One from another site must allow it with a CORS header. */
  src: string;
  /** What it shows. */
  alt: string;
  title?: string;
}

export interface PhotoPlanetProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Three to sixteen. They repeat until the planet is covered. Keep the list stable between renders. */
  pictures: readonly PlanetPicture[];
  /** 1 turns calmly, 0 stands still. */
  speed?: number;
  /** Runs when a picture comes off, and with null when it goes back. */
  onPick?: (index: number | null) => void;
  label?: string;
}
