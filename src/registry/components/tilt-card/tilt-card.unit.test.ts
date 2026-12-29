import { expect, it } from 'vitest';
import { leanFor } from './tilt-card.lean';

const area = { x: 100, y: 50, width: 200, height: 100 };

it.each([
  ['the middle', { x: 200, y: 100 }, [0, 0]],
  ['the top left', { x: 100, y: 50 }, [10, -10]],
  ['the bottom right', { x: 300, y: 150 }, [-10, 10]],
  ['far outside', { x: 900, y: 900 }, [-10, 10]],
])('leans for %s', (_name, pointer, [rotateX, rotateY]) => {
  const lean = leanFor(pointer, area, 10);
  expect(lean.rotateX).toBeCloseTo(rotateX ?? 0);
  expect(lean.rotateY).toBeCloseTo(rotateY ?? 0);
});

it('puts the light under the pointer and survives a card without a size', () => {
  expect(leanFor({ x: 150, y: 75 }, area, 10)).toMatchObject({ lightX: 25, lightY: 25 });
  const lean = leanFor({ x: 5, y: 5 }, { x: 0, y: 0, width: 0, height: 0 }, 10);
  expect(lean.rotateX).toBeCloseTo(0);
  expect(lean.rotateY).toBeCloseTo(0);
});
