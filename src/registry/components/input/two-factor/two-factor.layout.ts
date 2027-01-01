export const DIGITS = 6;
export const WIDTH = 280;
/** The white tile with the QR code in it. Scanners need its quiet edge. */
export const TILE = { x: 38, y: 0, size: 204, edge: 14 } as const;
export const BOX = { width: 40, height: 52, gap: 8 } as const;

export type Step = 'scan' | 'code' | 'on';

const boxLeft = (index: number) => index * (BOX.width + BOX.gap);

/** Where the frame is: around the QR code, around one digit, or around all of them. */
export function frameOf(step: Step, digit: number | 'all') {
  if (step === 'scan') {
    return { x: TILE.x, y: TILE.y, width: TILE.size, height: TILE.size, borderRadius: 20 };
  }
  if (step === 'on') return { x: 0, y: 0, width: WIDTH, height: BOX.height, borderRadius: 14 };
  if (digit === 'all') {
    return { x: -6, y: -6, width: WIDTH + 12, height: BOX.height + 12, borderRadius: 18 };
  }
  return { x: boxLeft(digit), y: 0, width: BOX.width, height: BOX.height, borderRadius: 12 };
}

export const stageHeight = (step: Step) => (step === 'scan' ? TILE.size : BOX.height);

/** The secret inside the address, in groups of four, for people who type it. */
export function keyOf(setupUrl: string): string {
  const secret = /[?&]secret=([^&]+)/i.exec(setupUrl)?.[1] ?? '';
  return secret.replaceAll(/.{4}(?=.)/g, '$& ');
}

export interface Stone {
  /** In the QR code. */
  from: { x: number; y: number };
  /** In the box of a digit. */
  to: { x: number; y: number };
  /** From 0 to 1: how long it waits. */
  delay: number;
}

/** Gives every dark square of a QR code a place in one of the boxes, so none crosses the whole card. */
export function stonesOf(rows: readonly (readonly boolean[])[]): { size: number; stones: Stone[] } {
  const count = rows.length || 1;
  const size = (TILE.size - TILE.edge * 2) / count;
  const dark = rows.flatMap((row, y) => row.flatMap((on, x) => (on ? [{ x, y }] : [])));
  const ordered = dark.toSorted((a, b) => a.x - b.x || a.y - b.y);
  const each = Math.ceil(ordered.length / DIGITS);
  const columns = Math.max(1, Math.round(Math.sqrt((each * BOX.width) / BOX.height)));
  const lines = Math.ceil(each / columns);
  const stones = ordered.map(({ x, y }, index) => {
    const box = Math.floor(index / each);
    const place = index % each;
    return {
      from: { x: TILE.x + TILE.edge + x * size, y: TILE.y + TILE.edge + y * size },
      to: {
        x: boxLeft(box) + ((place % columns) / columns) * (BOX.width - size) + size / 4,
        y: (Math.floor(place / columns) / lines) * (BOX.height - size) + size / 4,
      },
      // The lowest leave first, and it never looks like a grid that slides.
      delay: (1 - y / count) * 0.6 + (((x * 7 + y * 13) % 10) / 10) * 0.4,
    };
  });
  return { size, stones };
}
