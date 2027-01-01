import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { resettle, settle, spotsIn, throwAll, type Grain } from './particle-countdown.grains';

export interface CountdownSettings {
  /** All digits, without anything between them. */
  digits: string;
  burst: number;
}

/** Pixels from one grain to the next. */
const STEP = 3;
const GRAIN = 2.1;
const COLORED = 0.16;

/** Draws pairs of digits in equally wide columns. Only the digits that change burst. */
export function createCountdownEngine({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<CountdownSettings>) {
  let settings = first;
  let shown: string[] = [];
  let groups: Grain[][] = [];
  const sheet = document.createElement('canvas');
  const paper = sheet.getContext('2d', { willReadFrequently: true });
  const stage = createCanvasStage(host, canvas, { paint, resized: () => lay(true) });
  if (!stage || !paper) return null;
  const accent = () => getComputedStyle(host).getPropertyValue('--accent-grain') || stage.ink();

  /** Where one digit stands. Two of them share a column and move a little closer. */
  function placeOf(index: number) {
    const { width, height } = stage?.size ?? { width: 0, height: 0 };
    const column = width / (settings.digits.length / 2);
    const size = Math.min(height * 0.98, column * 0.74);
    const wide = size * 0.6;
    const middle = column * (Math.floor(index / 2) + 0.5) + (index % 2 === 0 ? -0.5 : 0.5) * wide;
    return { middle, size, wide };
  }

  function spotsOf(digit: string, index: number) {
    if (!stage || !paper) return [];
    const { middle, size, wide } = placeOf(index);
    const [width, height] = [Math.ceil(wide * 1.3), Math.ceil(stage.size.height)];
    if (width < 2 || height < 2) return [];
    sheet.width = width;
    sheet.height = height;
    paper.font = `700 ${size}px ${getComputedStyle(host).fontFamily}`;
    paper.textAlign = 'center';
    paper.textBaseline = 'middle';
    paper.fillText(digit, width / 2, height * 0.53);
    return spotsIn(paper.getImageData(0, 0, width, height).data, width, height, STEP).map(
      ({ x, y }) => ({ x: x + middle - width / 2, y }),
    );
  }

  function lay(fresh: boolean) {
    const next = settings.digits.split('');
    if (next.length !== shown.length) groups = next.map(() => []);
    for (const [index, digit] of next.entries()) {
      if (!fresh && digit === shown[index] && next.length === shown.length) continue;
      const before = groups[index] ?? [];
      const jumps = !fresh && !still && before.length > 0;
      const after = resettle(fresh ? [] : before, spotsOf(digit, index), Math.random);
      if (jumps) {
        const middle = { x: placeOf(index).middle, y: (stage?.size.height ?? 0) / 2 };
        throwAll(after, middle, settings.burst * 620, Math.random);
      } else {
        for (const grain of after) Object.assign(grain, { x: grain.homeX, y: grain.homeY });
      }
      groups[index] = after;
    }
    shown = next;
  }

  function paint(seconds: number): boolean {
    if (!stage) return false;
    const { pen, size } = stage;
    const moving = groups.map((grains) => !still && settle(grains, seconds)).some(Boolean);
    pen.clearRect(0, 0, size.width, size.height);
    for (const [color, isColored] of [
      [stage.ink(), false],
      [accent(), true],
    ] as const) {
      pen.fillStyle = color;
      for (const grain of groups.flat()) {
        if (grain.luck < COLORED !== isColored) continue;
        pen.fillRect(grain.x - GRAIN / 2, grain.y - GRAIN / 2, GRAIN, GRAIN);
      }
    }
    return moving;
  }

  return {
    change(next: CountdownSettings) {
      settings = next;
      if (stage.size.width > 0) lay(false);
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
