import { expect, it } from 'vitest';
import { areaOf, comb, newDrop, refine, spread } from './paper-marbling.motion';

it('grows a drop, and the ones around it keep their area', () => {
  const old = newDrop({ x: 0, y: 0 }, 0);
  spread([old], { x: 0, y: 0 }, 40 ** 2);
  expect(areaOf(old) / (Math.PI * 1600)).toBeGreaterThan(0.98);
  const before = areaOf(old);
  const fresh = newDrop({ x: 60, y: 0 }, 1);
  for (let step = 0; step < 20; step += 1) {
    spread([old, fresh], { x: 60, y: 0 }, 80);
    refine(old);
    refine(fresh);
  }
  expect(areaOf(old) / before).toBeCloseTo(1, 1);
  expect(areaOf(fresh) / (Math.PI * 1600)).toBeCloseTo(1, 1);
  // It was pushed aside, not covered.
  expect(Math.max(...old.edge.map(({ x }) => x))).toBeLessThan(25);
});

it('combs along the stroke, strongest under it', () => {
  const near = newDrop({ x: 50, y: 0 }, 0);
  const far = newDrop({ x: 50, y: 300 }, 0);
  comb([near, far], { x: 0, y: 0 }, { x: 100, y: 0 }, 30, 0.5);
  expect(near.edge[0]?.x).toBeGreaterThan(95);
  expect(far.edge[0]?.x).toBeCloseTo(50.5);
});

it('never has too many points', () => {
  const drop = newDrop({ x: 0, y: 0 }, 0);
  spread([drop], { x: 0, y: 0 }, 900 ** 2);
  for (let turn = 0; turn < 30; turn += 1) refine(drop);
  expect(drop.edge.length).toBeGreaterThan(200);
  expect(drop.edge.length).toBeLessThan(1801);
});
