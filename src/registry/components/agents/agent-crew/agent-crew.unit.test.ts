import { expect, it } from 'vitest';
import {
  clock,
  crewInWords,
  MOMENTS,
  pillWidth,
  pixelsOf,
  ROWS,
  stepsOf,
} from './agent-crew.logic';
import type { CrewMember } from './agent-crew.types';

const member = (status: CrewMember['status'], done: number): CrewMember => ({
  id: status,
  name: status,
  color: 'red',
  doing: '',
  status,
  steps: 4,
  done,
});
const members = [member('working', 1), member('waiting', 0), member('done', 4)];

it('adds up the steps and says them in a sentence', () => {
  expect(stepsOf(members)).toEqual({ done: 5, all: 12 });
  expect(crewInWords(members)).toBe('5 of 12 steps done. 1 at work, 1 waiting, 1 finished.');
  expect(clock(125)).toBe('2:05');
});

it('makes the pill wider for a larger team', () => {
  expect(pillWidth(members)).toBeGreaterThan(pillWidth(members.slice(0, 1)));
});

it('grows from the middle, and never out of the strip', () => {
  expect(pixelsOf([['a'], ['a', 'b', 'c']]).map(({ column, row }) => [column, row])).toEqual([
    [0, 2],
    [1, 2],
    [1, 3],
    [1, 1],
  ]);
  const many = pixelsOf(Array.from({ length: 90 }, () => ['a', 'b', 'c', 'd', 'e', 'f', 'g']));
  expect(Math.max(...many.map(({ column }) => column))).toBe(MOMENTS - 1);
  expect(many.every(({ row }) => row >= 0 && row < ROWS)).toBe(true);
});
