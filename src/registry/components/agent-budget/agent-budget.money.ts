import type { BudgetLine } from './agent-budget.types';

/** In whole cents, because 0.1 + 0.2 is not 0.3 for a computer. */
const cents = (amount: number) => Math.round(amount * 100);

export const spentOn = (lines: readonly BudgetLine[]) =>
  lines.reduce((sum, { amount }) => sum + cents(amount), 0) / 100;

export const moneyText = (amount: number, currency: string, short = false) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: short && Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

export type BudgetState = 'running' | 'close' | 'reached' | 'done';
export function budgetState(spent: number, limit: number, status: 'running' | 'done'): BudgetState {
  if (status === 'done') return 'done';
  if (cents(spent) >= cents(limit)) return 'reached';
  return spent >= limit * 0.8 ? 'close' : 'running';
}

export const raised = (limit: number, by: number) => (cents(limit) + cents(by)) / 100;
export const shareOf = (spent: number, limit: number) =>
  limit > 0 ? Math.max(0, Math.min(1, spent / limit)) : 1;
