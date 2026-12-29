import type { AgentIdentity } from '@/registry/core/agent-status';
import type { Subtask } from './agent-task.types';

export const agents: readonly AgentIdentity[] = [
  { id: 'scout', name: 'Scout', color: '#0b7a5c' },
  { id: 'writer', name: 'Writer', color: '#c2410c' },
  { id: 'builder', name: 'Builder', color: '#6d3fd6' },
];

const plan = [
  {
    id: 'research',
    label: 'Compare other prices',
    agent: 'scout',
    activity: ['Reading 14 price pages', 'Sorting what they include'],
  },
  {
    id: 'copy',
    label: 'Write the plan names',
    agent: 'writer',
    activity: ['Drafting three names', 'Making them shorter'],
  },
  {
    id: 'build',
    label: 'Build the page',
    agent: 'builder',
    activity: ['Laying out the cards', 'Adding the yearly switch', 'Checking the types'],
  },
  {
    id: 'check',
    label: 'Try it on a phone',
    agent: 'scout',
    activity: ['Opening it at 375 px', 'Pressing every button'],
  },
] as const;

const LENGTH = 11;
const FAILS_AT = 2 * LENGTH + 7;
export const lastTick = plan.length * LENGTH;

/** The build stops here until someone retries it. */
export const isStuck = (tick: number, fails: boolean) => fails && tick >= FAILS_AT;

/** The writer needs three tries, so the line branches after it. */
export function subtasksAt(tick: number, fails: boolean, rescued: boolean): Subtask[] {
  return plan.map((item, index) => {
    const spent = tick - index * LENGTH;
    const subtask: Subtask = { ...item, status: 'queued' };
    if (spent < 0) return subtask;
    subtask.status = spent >= LENGTH ? 'done' : 'running';
    subtask.progress = spent / LENGTH;
    if (item.id === 'copy' && spent >= 4) {
      subtask.retry = 'Tone check';
      subtask.retries = spent >= 8 ? 2 : 1;
    }
    if (item.id === 'build') {
      if (rescued) subtask.retry = 'Type errors';
      if (isStuck(tick, fails)) {
        subtask.status = 'failed';
        subtask.error = '2 type errors';
      }
    }
    return subtask;
  });
}
