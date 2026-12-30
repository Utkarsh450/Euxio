import { expect, it } from 'vitest';
import { meaning } from './agent-checkpoints.logic';

const points = ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id, time: '' }));

it('says what going there means', () => {
  expect(meaning(points, 'd', 'b')).toBe('Undoes 2 steps. You can come back.');
  expect(meaning(points, 'b', 'a')).toBe('Undoes 1 step. You can come back.');
  expect(meaning(points, 'a', 'd')).toBe('Brings back 3 steps.');
});
