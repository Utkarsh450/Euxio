import { describe, expect, it } from 'vitest';
import { lastBeat, stepsAt } from './agent-trace.demo.data';
import { announce, isOpen } from './agent-trace.open';
import type { AgentStep } from './agent-trace.types';

const step = (extra: Partial<AgentStep> = {}): AgentStep => ({
  id: 'a',
  label: 'Read files',
  status: 'done',
  icon: null,
  detail: 'more',
  ...extra,
});

describe('agent trace', () => {
  it('opens failed steps by itself, but respects what people chose', () => {
    expect(isOpen(step(), {})).toBe(false);
    expect(isOpen(step({ status: 'failed' }), {})).toBe(true);
    expect(isOpen(step({ status: 'failed' }), { a: false })).toBe(false);
    expect(isOpen(step(), { a: true })).toBe(true);
    expect(isOpen(step({ detail: undefined }), { a: true })).toBe(false);
  });

  it('announces the newest step only', () => {
    expect(announce([])).toBe('');
    expect(announce([step(), step({ label: 'Editing', status: 'running' })])).toBe('Editing');
    expect(announce([step({ status: 'failed' })])).toBe('Failed: Read files');
  });

  it('the demo finishes every step', () => {
    expect(stepsAt(0, false).map(({ status }) => status)).toEqual(['running']);
    expect(stepsAt(lastBeat, false).every(({ status }) => status === 'done')).toBe(true);
    expect(stepsAt(lastBeat, true).at(-1)?.status).toBe('failed');
  });
});
