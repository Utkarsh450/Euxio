import { describe, expect, it } from 'vitest';
import { add, announce, countText, progressOf, putBack, rename } from './agent-plan.logic';
import type { PlanStep, PlanStepStatus } from './agent-plan.types';

const steps: readonly PlanStep[] = ['a', 'b', 'c'].map((id) => ({ id, label: id.toUpperCase() }));
const ids = (list: readonly PlanStep[]) => list.map(({ id }) => id).join('');
const at = (...states: PlanStepStatus[]): PlanStep[] =>
  states.map((status, index) => ({ id: `${index}`, label: `Step ${index}`, status }));

describe('changing a plan', () => {
  it('puts a removed step back where it was', () => {
    const [first, second, third] = steps;
    if (!first || !second || !third) throw new Error('No steps');
    expect(ids(putBack([first, third], { step: second, index: 1 }))).toBe('abc');
    // Everything after it is gone too: then it goes to the end.
    expect(ids(putBack([first], { step: third, index: 2 }))).toBe('ac');
    expect(putBack(steps, { step: second, index: 0 })).toBe(steps);
  });

  it('changes a text, but never to nothing', () => {
    expect(rename(steps, 'b', '  New  ')[1]?.label).toBe('New');
    expect(rename(steps, 'b', '   ')).toBe(steps);
    expect(rename(steps, 'b', 'B')).toBe(steps);
    expect(rename(steps, 'gone', 'New')).toBe(steps);
  });

  it('adds steps with an id of their own', () => {
    const more = add(add(steps, 'One'), 'Two');
    expect(new Set(more.map(({ id }) => id)).size).toBe(5);
    const shorter = add(more.slice(1), 'Three');
    expect(new Set(shorter.map(({ id }) => id)).size).toBe(5);
    expect(add(steps, '  ')).toBe(steps);
  });
});

describe('the whole plan', () => {
  it('counts', () => {
    expect([countText(0), countText(1), countText(60)]).toEqual(['0 steps', '1 step', '60 steps']);
  });

  it('knows how far it is', () => {
    expect(progressOf('waiting', at('done')).overall).toBe('waiting');
    expect(progressOf('approved', at('queued', 'queued')).overall).toBe('approved');
    expect(progressOf('approved', at('done', 'queued')).overall).toBe('running');
    expect(progressOf('approved', at('done', 'failed')).overall).toBe('failed');
    expect(progressOf('approved', at('done', 'done'))).toEqual({
      done: 2,
      over: true,
      overall: 'done',
    });
    expect(progressOf('approved', []).over).toBe(false);
  });

  it('speaks about decisions, failures and the end, not about every step', () => {
    const heard = Array.from({ length: 61 }, (_, done) =>
      announce(
        'Plan',
        'approved',
        at(...Array.from({ length: 60 }, (__, index) => (index < done ? 'done' : 'queued'))),
        false,
        undefined,
      ),
    );
    expect([...new Set(heard)]).toEqual(['Approved: Plan', 'Done: Plan']);
    expect(announce('Plan', 'approved', at('done', 'failed'), false, undefined)).toBe(
      'Failed: Step 1',
    );
    expect(announce('Plan', 'waiting', steps, false, 'Offline')).toBe('Did not work: Offline');
  });
});
