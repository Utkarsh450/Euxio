import type { Season } from '@/shared/lib/season';

/** What falls in the seasons between winter and summer. */
export type LeafSeason = Extract<Season, 'autumn' | 'spring'>;
export type Theme = 'dark' | 'light';

/** `x` is the leaf and `o` its veins and stem. */
export type Shape = readonly string[];

const maple = [
  '....x....',
  '...xxx...',
  'x..xox..x',
  'xx.xox.xx',
  '.xxxoxxx.',
  '..xxoxx..',
  '.xxxoxxx.',
  '...xox...',
  '....o....',
];
/** Longer than wide, or it would look like a square when it lies at an angle. */
const beech = ['..x..', '.xox.', 'xxoxx', 'xxoxx', 'xxoxx', '.xox.', '.xox.', '..o..', '..o..'];
const small = ['.x.', 'xox', 'xox', 'xox', '.x.', '.o.'];

const blossom = ['..xxx..', '.xxxxx.', 'xxxoxxx', 'xxoooxx', 'xxxoxxx', '.xxxxx.', '..xxx..'];
const petal = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xox..', '...o...'];
const bud = ['.x.x.', 'xxxxx', '.xxx.', '..o..'];

/** The first ones are seen more often. */
export const shapes: Record<LeafSeason, readonly Shape[]> = {
  autumn: [beech, maple, small, beech, maple],
  spring: [petal, bud, petal, bud, blossom],
};

/** A leaf, its veins, and the light on its upper edge. */
export type LeafColors = readonly [face: string, vein: string, light: string];

/** Darker on a white page, so they still stand out. */
export const colors: Record<LeafSeason, Record<Theme, readonly LeafColors[]>> = {
  autumn: {
    dark: [
      ['#ea7a2c', '#a9470f', '#ffa95c'],
      ['#bf2f26', '#7c1713', '#e85a45'],
      ['#efae33', '#b0750f', '#ffd876'],
      ['#dc5226', '#94290f', '#f98350'],
    ],
    light: [
      ['#e2701f', '#9d400d', '#f79a4c'],
      ['#b52a22', '#741410', '#dc5441'],
      ['#e5a01f', '#9f680a', '#f7c355'],
      ['#d2491f', '#8a250d', '#ef7644'],
    ],
  },
  spring: {
    dark: [
      ['#f7b3ca', '#d8759a', '#ffd9e5'],
      ['#ffe6ee', '#f0a6bf', '#ffffff'],
      ['#ec8fb0', '#c05a81', '#fcb9cf'],
    ],
    light: [
      ['#ee8aae', '#c44f7b', '#f7b3ca'],
      ['#f6b5cb', '#dd7a9e', '#fbd3e0'],
      ['#dd6791', '#a83c65', '#f096b5'],
    ],
  },
};
