import { expect, it } from 'vitest';
import { partsOf } from './split-bill.print';
import { leftOf, sharesOf } from './split-bill.shares';
import { COLUMNS, createNet, nextStitch, stepPaper, type Paper } from './split-bill.sheet';

const people = ['a', 'b', 'c'].map((id) => ({
  id,
  name: id,
  items: [{ name: 'Tea', price: 3.1 }],
}));

it('shares every cent, and loses none', () => {
  const shares = sharesOf(people, [{ name: 'Service', price: 10 }]);
  expect(shares.map(({ total }) => total)).toEqual([6.44, 6.43, 6.43]);
  expect(leftOf(shares, [])).toBe(19.3);
  expect(leftOf(shares, ['a'])).toBe(12.86);
  expect(leftOf(shares, ['a', 'b', 'c'])).toBe(0);
});

it('puts one part after the other on the paper', () => {
  const { parts, long } = partsOf(sharesOf(people, []));
  expect(parts).toHaveLength(4);
  for (const [index, part] of parts.entries()) {
    const next = parts[index + 1];
    expect(part.from + part.long).toBeCloseTo(next?.from ?? long);
  }
});

it('hangs still and in one piece, and falls where it is cut', () => {
  const nets = [createNet('', 0, 60, 200), createNet('a', 60, 90, 200)];
  const paper: Paper = { nets, width: 200, out: 150, long: 150, time: 0 };
  for (let i = 0; i < 240; i += 1) stepPaper(paper, null);
  const lowest = () => nets[1]?.now.at(-2) ?? 0;
  expect(lowest()).toBeGreaterThan(140);
  expect(lowest()).toBeLessThan(165);
  nets[1]?.stitches.fill(0);
  for (let i = 0; i < 60; i += 1) stepPaper(paper, null);
  expect(lowest()).toBeGreaterThan(220);
  expect(nets[0]?.now.at(-2)).toBeLessThan(75);
});

it('tears from the side the hand is on', () => {
  const stitches = new Float32Array(COLUMNS).fill(1);
  expect(nextStitch(stitches, true)).toBe(0);
  expect(nextStitch(stitches, false)).toBe(COLUMNS - 1);
  stitches[0] = 0;
  expect(nextStitch(stitches, true)).toBe(1);
  expect(nextStitch(stitches.fill(0), true)).toBe(-1);
});
