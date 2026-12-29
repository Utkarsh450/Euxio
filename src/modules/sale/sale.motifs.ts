import type { Season } from '@/shared/lib/season';

/** Small pixel pictures: `x` is one block, `o` one in the second color. */
type Motif = readonly string[];

const flake = ['...x...', '.x.x.x.', '..xxx..', 'xxxoxxx', '..xxx..', '.x.x.x.', '...x...'];
const crystal = ['x...x', '.x.x.', '..o..', '.x.x.', 'x...x'];
const petal = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xox..', '...o...'];
const blossom = ['..xxx..', '.xxxxx.', 'xxxoxxx', 'xxoooxx', 'xxxoxxx', '.xxxxx.', '..xxx..'];
const sun = [
  '....x....',
  '.x.....x.',
  '...ooo...',
  '..ooooo..',
  'x.ooooo.x',
  '..ooooo..',
  '...ooo...',
  '.x.....x.',
  '....x....',
];
const spark = ['..x..', '..x..', 'xxoxx', '..x..', '..x..'];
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
const beech = ['..x..', '.xox.', 'xxoxx', 'xxoxx', 'xxoxx', '.xox.', '.xox.', '..o..', '..o..'];

export const motifs: Readonly<
  Record<Season, { shapes: readonly [Motif, Motif]; colors: readonly [string, string] }>
> = {
  winter: { shapes: [flake, crystal], colors: ['#b9dcff', '#ffffff'] },
  spring: { shapes: [petal, blossom], colors: ['#ffbdd4', '#fff0b8'] },
  summer: { shapes: [spark, sun], colors: ['#8fe9f2', '#ffd45e'] },
  autumn: { shapes: [beech, maple], colors: ['#ffa14a', '#ffd88a'] },
};

/** All blocks of one color as one path. */
export const pathOf = (motif: Motif, block: 'x' | 'o') =>
  motif
    .flatMap((row, y) => Array.from(row, (one, x) => (one === block ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');

/** Where they lie on the left side, from the edge inwards. The right side mirrors it. */
export const places = [
  { shape: 0, x: 3, y: 58, size: 20, turn: -14, opacity: 0.9 },
  { shape: 1, x: 12, y: 12, size: 15, turn: 18, opacity: 0.65 },
  { shape: 0, x: 24, y: 48, size: 12, turn: 40, opacity: 0.55 },
  { shape: 1, x: 36, y: 60, size: 19, turn: -8, opacity: 0.7 },
  { shape: 0, x: 50, y: 14, size: 14, turn: -32, opacity: 0.5 },
  { shape: 0, x: 66, y: 58, size: 11, turn: 22, opacity: 0.4 },
  { shape: 1, x: 82, y: 20, size: 10, turn: -20, opacity: 0.3 },
] as const;
