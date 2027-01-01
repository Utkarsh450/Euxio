import { expect, it } from 'vitest';
import { changeOf, nextSquare, scoreOf, wordsFor } from './agent-evals.logic';
import type { EvalCase } from './agent-evals.types';

const one = (result: EvalCase['result'], before?: 'passed' | 'failed'): EvalCase => ({
  id: 'a',
  name: 'Refund',
  result,
  ...(before ? { before } : {}),
});

it('scores what has finished, and compares only what both versions had', () => {
  const cases = [one('passed', 'failed'), one('passed', 'passed'), one('failed'), one('running')];
  expect(scoreOf(cases)).toEqual({ score: 67, ended: 3, change: 50 });
  expect(scoreOf([])).toEqual({ score: 0, ended: 0, change: 0 });
});

it('knows what broke and what was repaired', () => {
  expect(changeOf(one('failed', 'passed'))).toBe('broken');
  expect(changeOf(one('passed', 'failed'))).toBe('fixed');
  expect(changeOf(one('failed', 'failed'))).toBeNull();
  expect(wordsFor(one('failed', 'passed'))).toBe('Refund: failed, worked before');
});

it('moves through the grid, and never out of it', () => {
  expect(nextSquare('ArrowDown', 1, 10, 4)).toBe(5);
  expect(nextSquare('ArrowDown', 8, 10, 4)).toBeUndefined();
  expect(nextSquare('ArrowLeft', 0, 10, 4)).toBeUndefined();
  expect(nextSquare('End', 0, 10, 4)).toBe(9);
  expect(nextSquare('a', 0, 10, 4)).toBeUndefined();
});
