import type { MarkerLook } from './marker-text.types';

interface Stroke {
  /** In a box of 100 by 100 that is stretched over the words. */
  path: string;
  /** In em, so it grows with the words. */
  width: number;
  /** How far the drawing goes over the words on each side, in em. */
  out: readonly [across: number, up: number];
  seconds: number;
}

export const strokes: Record<MarkerLook, Stroke> = {
  /* A shape and not a line, so it covers the words also when they need two lines. */
  highlight: {
    path: 'M0.5 9C22 3 52 8 74 4S95 5 99.4 7C98.6 30 100 62 99 92C80 97 55 93 33 96S8 95 1.2 94C0 64 1.6 36 0.5 9Z',
    width: 0,
    out: [0.12, 0.02],
    seconds: 0.5,
  },
  underline: {
    path: 'M1 95C22 88 46 91 66 89S88 88 99 91C80 93 58 95 38 99C52 97 70 97 84 98',
    width: 0.075,
    out: [0.04, 0.08],
    seconds: 0.6,
  },
  circle: {
    path: 'M62 5C30 -2 3 14 2 48C1 84 28 98 56 97C84 96 99 78 98 46C97 14 72 0 40 6C30 8 22 11 15 17',
    width: 0.065,
    out: [0.32, 0.2],
    seconds: 0.8,
  },
  strike: {
    path: 'M1 54C28 47 52 59 74 51S94 50 99 53',
    width: 0.09,
    out: [0.08, 0],
    seconds: 0.4,
  },
};
