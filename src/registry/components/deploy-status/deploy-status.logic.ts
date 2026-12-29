import type { DeployStep } from './deploy-status.types';

export function summaryOf(steps: readonly DeployStep[]) {
  if (steps.some(({ state }) => state === 'failed')) return 'failed';
  if (steps.length > 0 && steps.every(({ state }) => state === 'done')) return 'live';
  return steps.some(({ state }) => state !== 'waiting') ? 'deploying' : 'waiting';
}
