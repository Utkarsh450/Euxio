import type { Locator } from '@playwright/test';

/** Everything here is recorded on every frame, because a jump is over before a screenshot. */
type Sample = readonly [time: number, value: number];
type Reading = 'width' | 'height' | 'left' | 'top' | 'clipBottom' | 'clipRight';

/** Reads one number from an element on every frame while `act` runs. */
export async function record(
  target: Locator,
  reading: Reading,
  act: () => Promise<void>,
  settle = 700,
) {
  const handle = await target.elementHandle();
  if (!handle) throw new Error('Nothing to record');
  const recorder = await handle.evaluateHandle((element, what) => {
    const samples: [number, number][] = [];
    let on = true;
    const read = () => {
      if (what === 'clipBottom') {
        return Number.parseFloat(getComputedStyle(element).clipPath.split(' ')[2] ?? '0');
      }
      if (what === 'clipRight') {
        return Number.parseFloat(getComputedStyle(element).clipPath.split(' ')[1] ?? '0');
      }
      return element.getBoundingClientRect()[what];
    };
    const tick = (now: number) => {
      if (element.isConnected) samples.push([now, read()]);
      if (on) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return {
      stop: () => {
        on = false;
        return samples;
      },
    };
  }, reading);
  await act();
  await target.page().waitForTimeout(settle);
  return recorder.evaluate((it) => it.stop());
}

/** The biggest change in one 60th of a second. Dropped frames on a busy computer do not count. */
export function biggestStep(samples: readonly Sample[]): number {
  return Math.max(
    0,
    ...samples.slice(1).map(([time, value], index) => {
      const [lastTime, last] = samples[index] ?? [time, value];
      return (Math.abs(value - last) * 16.7) / Math.max(16.7, time - lastTime);
    }),
  );
}

export async function boxOf(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error('Not on the page');
  return box;
}
