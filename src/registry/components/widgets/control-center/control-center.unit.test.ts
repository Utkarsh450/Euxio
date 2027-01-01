import { expect, it } from 'vitest';
import { clamp, draggedTo } from './control-center.logic';

it('moves as far as the finger, from where the slider was', () => {
  expect(draggedTo(40, 80, 160)).toBe(90);
  expect(draggedTo(40, -160, 160)).toBe(-60);
  expect([clamp(-60), clamp(140), clamp(7)]).toEqual([0, 100, 7]);
});
