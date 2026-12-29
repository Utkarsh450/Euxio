import { expect, it } from 'vitest';
import { summaryOf } from './deploy-status.logic';
import type { DeployStep } from './deploy-status.types';

const steps = (...states: DeployStep['state'][]) =>
  states.map((state, index) => ({ id: String(index), label: 'Step', state }));

it.each([
  [steps(), 'waiting'],
  [steps('waiting', 'waiting'), 'waiting'],
  [steps('done', 'waiting'), 'deploying'],
  [steps('running', 'waiting'), 'deploying'],
  [steps('done', 'failed'), 'failed'],
  [steps('done', 'done'), 'live'],
])('sums up steps %#', (list, text) => {
  expect(summaryOf(list)).toBe(text);
});
