import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createPaintLoop } from './paint-loop';

let frames: FrameRequestCallback[] = [];
let show: (visible: boolean) => void = () => {};
const disconnect = vi.fn<() => void>();

function runFrame(now: number) {
  const due = frames;
  frames = [];
  for (const frame of due) frame(now);
}

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        show = (isIntersecting) => report([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

it('paints only while the element is on the screen', () => {
  const paint = vi.fn<(seconds: number) => boolean>(() => true);
  createPaintLoop(document.body, paint);
  runFrame(0);
  expect(paint).not.toHaveBeenCalled();
  show(true);
  runFrame(performance.now());
  runFrame(performance.now());
  expect(paint).toHaveBeenCalledTimes(2);
  show(false);
  runFrame(performance.now());
  expect(paint).toHaveBeenCalledTimes(2);
});

it('rests when there is nothing left to do, and wakes only once per frame', () => {
  const paint = vi.fn<(seconds: number) => boolean>(() => false);
  const loop = createPaintLoop(document.body, paint);
  show(true);
  runFrame(performance.now());
  expect(frames).toHaveLength(0);
  loop.wake();
  loop.wake();
  expect(frames).toHaveLength(1);
});

it('never leaps ahead after a long frame, and stops for good', () => {
  const paint = vi.fn<(seconds: number) => boolean>(() => true);
  const loop = createPaintLoop(document.body, paint);
  show(true);
  runFrame(performance.now());
  runFrame(performance.now() + 9000);
  expect(paint).toHaveBeenLastCalledWith(0.05);
  loop.destroy();
  loop.wake();
  expect(frames).toHaveLength(0);
  expect(disconnect).toHaveBeenCalled();
});

it('moves on already in the first frame after a rest, so a click is never lost', () => {
  const paint = vi.fn<(seconds: number) => boolean>(() => false);
  const loop = createPaintLoop(document.body, paint);
  show(true);
  runFrame(performance.now());
  loop.wake();
  // The browser gives a frame the time at which it began, which may be before the click.
  runFrame(performance.now() - 8);
  expect(paint).toHaveBeenCalledTimes(2);
  expect(paint).toHaveBeenLastCalledWith(1 / 60);
});

it('takes longer steps where that does no harm', () => {
  const paint = vi.fn<(seconds: number) => boolean>(() => true);
  createPaintLoop(document.body, paint, 0.4);
  show(true);
  runFrame(1000);
  runFrame(1250);
  expect(paint).toHaveBeenLastCalledWith(0.25);
});
