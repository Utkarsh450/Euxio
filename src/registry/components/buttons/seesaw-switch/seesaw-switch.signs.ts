import type { SignPicture } from './seesaw-switch.types';

export const sun: SignPicture = [
  '        |        ',
  '  \\     |     /  ',
  '   \\         /   ',
  '      *#*#*      ',
  '     *#@@@#*     ',
  '- -  #@@@@@#  - -',
  '     *#@@@#*     ',
  '      *#*#*      ',
  '   /         \\   ',
  '  /     |     \\  ',
  '        |        ',
];
export const moon: SignPicture = [
  '      *#*        ',
  '  +     *#@*     ',
  '          #@@#   ',
  '           #@@*  ',
  '     *     @@@#  ',
  '           @@@@  ',
  '           @@@#  ',
  '           #@@*  ',
  '  *       #@@#   ',
  '        *#@*     ',
  '      *#*        ',
];
export const check: SignPicture = [
  '                 ',
  '             *#  ',
  '            #@*  ',
  '           #@#   ',
  '  *#      #@#    ',
  '  *@#    #@#     ',
  '   #@#  #@#      ',
  '    #@##@#       ',
  '     #@@#        ',
  '      ##         ',
];
export const cross: SignPicture = [
  '                 ',
  '   *#       #*   ',
  '   #@#     #@#   ',
  '    #@#   #@#    ',
  '      #@#@#      ',
  '       @@@       ',
  '      #@#@#      ',
  '    #@#   #@#    ',
  '   #@#     #@#   ',
  '   *#       #*   ',
];

export interface Sign {
  letter: string;
  /** From the middle of the picture, in cells. */
  x: number;
  y: number;
}
export function signsOf(picture: SignPicture): readonly Sign[] {
  const wide = Math.max(1, ...picture.map((row) => row.length));
  return picture.flatMap((row, y) =>
    Array.from(row).flatMap((letter, x) =>
      letter === ' ' ? [] : [{ letter, x: x - (wide - 1) / 2, y: y - (picture.length - 1) / 2 }],
    ),
  );
}

export interface Flyer {
  /** Null when there is nothing for it on that side: it fades. */
  off: Sign | null;
  on: Sign | null;
  /** From 0 to 1: who leaves first. */
  waits: number;
}
/** From one corner to the other. */
const sort = (signs: readonly Sign[]) =>
  signs.toSorted((a, b) => a.y * 0.7 + a.x - (b.y * 0.7 + b.x));

/** Gives each letter of one picture a place in the other. Neighbors stay neighbors. */
export function pairUp(off: SignPicture, on: SignPicture): readonly Flyer[] {
  const [from, to] = [sort(signsOf(off)), sort(signsOf(on))];
  const count = Math.max(from.length, to.length);
  return Array.from({ length: count }, (_, i) => ({
    off: from[i] ?? null,
    on: to[i] ?? null,
    waits: count < 2 ? 0 : i / (count - 1),
  }));
}
/** How far one letter is when the whole flight is at `part`. */
export function flownAt(part: number, waits: number): number {
  const own = Math.max(0, Math.min(1, part * 1.65 - waits * 0.65));
  return own * own * (3 - 2 * own);
}
