import { expect, it } from 'vitest';
import { middleOf, nextText, percentOf, ropeState } from './rope-flow.board';
import { brushRope, hangRope, spotOn, swingRope } from './rope-flow.rope';

const [from, to] = [
  { x: 0, y: 0 },
  { x: 200, y: 0 },
];
function settled(slack: number) {
  const rope = hangRope(from, to);
  let steps = 0;
  while (swingRope(rope, from, to, slack, 1 / 60) && steps < 2000) steps += 1;
  return { rope, steps };
}

it('hangs lower with more slack, tied at both ends, and comes to rest', () => {
  const [tight, loose] = [settled(0.02), settled(0.4)];
  expect(loose.steps).toBeLessThan(2000);
  expect(spotOn(loose.rope, 0.5).y).toBeGreaterThan(spotOn(tight.rope, 0.5).y + 30);
  expect(spotOn(loose.rope, 0)).toEqual(from);
  expect(spotOn(loose.rope, 1)).toEqual(to);
});

it('swings when a hand brushes it, and not when the hand is far away', () => {
  const { rope } = settled(0.3);
  expect(brushRope(rope, { x: 100, y: -300 }, { x: 5, y: 0 })).toBe(false);
  expect(brushRope(rope, spotOn(rope, 0.5), { x: 5, y: 0 })).toBe(true);
  expect(swingRope(rope, from, to, 0.3, 1 / 60)).toBe(true);
});

const card = { width: 100, height: 40 };
it('keeps every card on the board, and runs down on a narrow one', () => {
  const board = { width: 1000, height: 400 };
  expect(middleOf({ x: 50, y: 25 }, card, board)).toEqual({ x: 500, y: 100 });
  expect(middleOf({ x: 0, y: 100 }, card, board)).toEqual({ x: 50, y: 380 });
  const phone = { width: 300, height: 600 };
  expect(middleOf({ x: 25, y: 50 }, card, phone)).toEqual({ x: 150, y: 150 });
  expect(percentOf({ x: 150, y: 150 }, phone)).toEqual({ x: 25, y: 50 });
});

it('sends light only to a step that works', () => {
  expect(ropeState('done', 'running')).toBe('live');
  expect(ropeState('running', 'waiting')).toBe('idle');
  expect(ropeState('done', 'done')).toBe('done');
  expect(ropeState('done', 'failed')).toBe('failed');
  expect(ropeState(undefined, 'running')).toBe('idle');
});

it('says in words where a step leads', () => {
  const steps = ['a', 'b', 'c'].map((id) => ({
    id,
    label: id.toUpperCase(),
    state: 'waiting' as const,
    x: 0,
    y: 0,
  }));
  const links = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
  ];
  expect(nextText('a', links, steps)).toBe('Leads to B and C');
  expect(nextText('c', links, steps)).toBe('The last step');
});
