import type { Share } from './split-bill.shares';

/** In the pixels of the page. */
export const PAPER = 236;
const SIDE = 18;
const LINE = 16;
const SHARP = 3;

export interface PrintedPart {
  id: string;
  from: number;
  long: number;
}
interface Words {
  place: string;
  note: string | undefined;
  shares: readonly Share[];
  format: (amount: number) => string;
  font: string;
}

const HEAD = 66;
const TAIL = 54;
const longOf = ({ person, extra }: Share) =>
  30 + (person.items.length + (extra > 0 ? 1 : 0)) * LINE + 14;

/** Where each part begins on the paper. */
export function partsOf(shares: readonly Share[]): { parts: PrintedPart[]; long: number } {
  const parts: PrintedPart[] = [{ id: '', from: 0, long: HEAD }];
  let from = HEAD;
  for (const [index, share] of shares.entries()) {
    const long = longOf(share) + (index === shares.length - 1 ? TAIL : 0);
    parts.push({ id: share.person.id, from, long });
    from += long;
  }
  return { parts, long: from };
}

const ink = (alpha: number) => `rgb(38 35 32 / ${alpha})`;

/** Prints the bill on a picture, the way a small thermal printer does: gray, and never quite even. */
export function printBill({ place, note, shares, format, font }: Words): HTMLCanvasElement | null {
  const { parts, long } = partsOf(shares);
  const canvas = document.createElement('canvas');
  canvas.width = PAPER * SHARP;
  canvas.height = Math.ceil(long * SHARP);
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  pen.scale(SHARP, SHARP);
  pen.fillStyle = '#fdfbf6';
  pen.fillRect(0, 0, PAPER, long);
  for (let i = 0; i < 1500; i += 1) {
    pen.fillStyle = Math.random() < 0.5 ? 'rgb(120 100 70 / 0.05)' : 'rgb(255 255 255 / 0.5)';
    pen.fillRect(Math.random() * PAPER, Math.random() * long, Math.random() * 5, 0.5);
  }
  const write = (
    words: string,
    x: number,
    y: number,
    style: string,
    align: CanvasTextAlign = 'left',
    most = 999,
  ) => {
    pen.font = `${style} ${font}`;
    pen.textAlign = align;
    pen.fillText(words, x, y, most);
  };
  const row = (name: string, price: string, y: number, style: string) => {
    write(name, SIDE, y, style, 'left', PAPER - SIDE * 2 - 64);
    write(price, PAPER - SIDE, y, style, 'right');
  };
  pen.fillStyle = ink(0.94);
  write(place.toUpperCase(), PAPER / 2, 34, '700 15px', 'center', PAPER - SIDE * 2);
  pen.fillStyle = ink(0.66);
  if (note) write(note, PAPER / 2, 52, '500 11px', 'center');
  for (const [index, share] of shares.entries()) {
    const part = parts[index + 1];
    if (!part) continue;
    let y = part.from + 25;
    pen.fillStyle = ink(0.94);
    row(share.person.name, format(share.total), y, '700 13px');
    for (const item of share.person.items) {
      y += LINE;
      pen.fillStyle = ink(0.8);
      row(item.name, format(item.price), y, '500 11px');
    }
    if (share.extra > 0) {
      y += LINE;
      pen.fillStyle = ink(0.58);
      row('Share of extras', format(share.extra), y, '500 11px');
    }
    // Small holes, where it is meant to come apart.
    pen.fillStyle = 'rgb(60 50 40 / 0.34)';
    for (let x = 3; x < PAPER; x += 6) pen.fillRect(x, part.from - 0.5, 2.6, 1);
  }
  const bars = long - TAIL + 8;
  let x = SIDE + 14;
  pen.fillStyle = ink(0.9);
  for (let i = 0; x < PAPER - SIDE - 14; i += 1) {
    const wide = 1 + ((i * 7 + place.length * 3) % 4) * 0.7;
    pen.fillRect(x, bars, wide, 30);
    x += wide + 1.2 + ((i * 5) % 3);
  }
  // The head of the printer skips a little here and there.
  pen.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i += 1) {
    pen.fillStyle = `rgb(253 251 246 / ${0.06 + Math.random() * 0.16})`;
    pen.fillRect(Math.random() * PAPER, 0, 0.6 + Math.random() * 1.6, long);
  }
  return canvas;
}
