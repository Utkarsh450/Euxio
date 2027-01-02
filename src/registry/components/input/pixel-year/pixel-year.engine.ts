import { createPaintLoop } from '@/registry/core/canvas';
import { near } from '@/registry/core/stage-loop';
import { HIGH, WIDE } from './pixel-year.land';
import { createPicture, masksOf } from './pixel-year.picture';
import type { YearMonth } from './pixel-year.types';

export interface YearSettings {
  months: readonly YearMonth[];
  /** Where the handle is, also between two months. */
  at: number;
  isHeld: boolean;
}
const nothing = { change: () => undefined, destroy: () => undefined };
/** Old consoles did not move faster either, and half of the frames cost half as much. */
const BEAT = 1 / 30;

export function createYear(host: HTMLElement, first: YearSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.width = WIDE;
  canvas.height = HIGH;
  canvas.className = 'pointer-events-none absolute inset-0 size-full [image-rendering:pixelated]';
  const pen = canvas.getContext('2d');
  if (!pen) return nothing;
  host.append(canvas);
  const write = () =>
    masksOf(
      settings.months.map(({ short }) => short),
      getComputedStyle(host).fontFamily,
    );
  let picture = createPicture(write());
  let now = first.at;
  let time = 40;
  let rush = 0;
  let hold = 0;
  let owed = BEAT;
  let isGone = false;

  function paint(seconds: number): boolean {
    time += still ? 0 : seconds;
    owed += seconds;
    const before = now;
    now = still ? settings.at : near(now, settings.at, seconds, 13);
    if (seconds > 0)
      rush = near(rush, still ? 0 : Math.min(1, Math.abs(now - before) / seconds / 9), seconds, 11);
    hold = still ? Number(settings.isHeld) : near(hold, Number(settings.isHeld), seconds, 16);
    const isQuick = Math.abs(now - settings.at) > 0.01;
    if (owed < BEAT && !isQuick && seconds > 0) return !still;
    owed %= BEAT;
    pen?.putImageData(picture.paint(now, time, rush, hold), 0, 0);
    return !still;
  }
  const loop = createPaintLoop(host, paint);
  paint(0);
  void document.fonts?.ready.then(() => {
    if (isGone) return;
    picture = createPicture(write());
    paint(0);
  });

  return {
    change(next: YearSettings) {
      const isNew = next.months !== settings.months;
      settings = next;
      if (isNew) picture = createPicture(write());
      if (still) paint(0);
      loop.wake();
    },
    destroy() {
      isGone = true;
      loop.destroy();
      canvas.remove();
    },
  };
}
