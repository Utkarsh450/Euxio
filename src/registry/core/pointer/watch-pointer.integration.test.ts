import { expect, it, vi } from 'vitest';
import { watchPointer } from './watch-pointer';

const nextFrame = async () => new Promise((done) => requestAnimationFrame(done));
const moveTo = (x: number) =>
  window.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: 5 }));

it('has one listener for everybody, and tells them once a frame', async () => {
  const added = vi.spyOn(window, 'addEventListener');
  const removed = vi.spyOn(window, 'removeEventListener');
  const [one, two] = [vi.fn<() => void>(), vi.fn<() => void>()];
  const [leaveOne, leaveTwo] = [watchPointer(one), watchPointer(two)];
  expect(added).toHaveBeenCalledTimes(1);

  moveTo(1);
  moveTo(2);
  moveTo(3);
  await nextFrame();
  expect(one.mock.calls).toEqual([[{ x: 3, y: 5 }]]);
  expect(two).toHaveBeenCalledTimes(1);

  leaveOne();
  expect(removed).not.toHaveBeenCalled();
  leaveTwo();
  expect(removed).toHaveBeenCalledTimes(1);
  moveTo(9);
  await nextFrame();
  expect(two).toHaveBeenCalledTimes(1);
});
