import { expect, it } from 'vitest';
import { budgetState, moneyText, raised, shareOf, spentOn } from './agent-budget.money';

const lines = [0.1, 0.2, 0.7].map((amount, index) => ({ id: String(index), label: '', amount }));

it('adds money without losing a cent', () => {
  expect(spentOn(lines)).toBe(1);
  expect(budgetState(spentOn(lines), 1, 'running')).toBe('reached');
  expect(raised(0.1, 0.2)).toBe(0.3);
});

it('knows when it gets close, and that a finished run asks for nothing', () => {
  expect([1, 8, 10, 12].map((spent) => budgetState(spent, 10, 'running'))).toEqual([
    'running',
    'close',
    'reached',
    'reached',
  ]);
  expect(budgetState(12, 10, 'done')).toBe('done');
});

it('fills the bar, and never over its end', () => {
  expect([shareOf(5, 10), shareOf(30, 10), shareOf(0, 0)]).toEqual([0.5, 1, 1]);
});

it('writes money', () => {
  expect(moneyText(6.5, 'USD')).toBe('$6.50');
  expect(moneyText(15, 'USD', true)).toBe('$15');
  expect(moneyText(15.5, 'EUR', true)).toBe('€15.50');
});
