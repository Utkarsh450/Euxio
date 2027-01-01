import { ink, mosaic, ripple, weave, type Scene } from './picture-drop.arrivals';
import { pixels } from './picture-drop.pixels';
import type { ArrivalName } from './picture-drop.types';

/** Each one draws the whole picture at 1, and nothing at 0. */
export const arrivals: Record<ArrivalName, (scene: Scene, time: number) => void> = {
  pixels,
  ink,
  weave,
  ripple,
  mosaic,
};

/** Seconds. */
export const lasts: Record<ArrivalName, number> = {
  pixels: 1.7,
  ink: 1.25,
  weave: 1.3,
  ripple: 1.15,
  mosaic: 1.1,
};
