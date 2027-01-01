import { expect, it } from 'vitest';
import { fleets, tick, type DemoAgent } from './agent-fleet.demo.data';
import { announce, orderAgents, summary } from './agent-fleet.logic';
import type { FleetAgent, FleetStatus } from './agent-fleet.types';

const agent = (id: string, status: FleetStatus, more: Partial<FleetAgent> = {}): FleetAgent => ({
  id,
  name: id,
  color: '#000',
  status,
  ...more,
});
const ids = (agents: readonly FleetAgent[]) => agents.map(({ id }) => id).join('');
const all = [
  agent('a', 'done'),
  agent('b', 'queued'),
  agent('c', 'running'),
  agent('d', 'waiting'),
  agent('e', 'failed'),
  agent('f', 'stopped'),
  agent('g', 'running'),
];

it('puts what needs a person first, and keeps the given order otherwise', () => {
  expect(ids(orderAgents(all))).toBe('decgbaf');
  expect(ids(all)).toBe('abcdefg');
});

it('keeps every place while it is held, and adds new ones at the end', () => {
  expect(ids(orderAgents(all, ['a', 'c', 'x', 'g']))).toBe('acgdebf');
});

it('counts in words', () => {
  expect(summary(all)).toBe('1 needs you, 1 failed, 2 running, 1 queued, 1 stopped, 1 done');
  expect(summary([agent('a', 'waiting'), agent('b', 'waiting')])).toBe('2 need you');
  expect(summary([])).toBe('');
});

it('announces what matters, and nothing about progress', () => {
  expect(announce([agent('Ann', 'waiting', { need: 'Send it?' })])).toEqual({
    waiting: 'Ann needs you. Send it?',
    failed: '',
    done: '',
  });
  expect(announce([agent('a', 'failed'), agent('b', 'failed')]).failed).toBe('2 agents failed');
  expect(announce([agent('a', 'done')]).done).toBe('All agents are done');
  expect(announce([]).done).toBe('');
});

const run = (fails: boolean) => {
  let now: readonly DemoAgent[] = fleets.many;
  for (let at = 0; at < 400; at += 1)
    now = tick(now, { seconds: 1, fails, places: 12 }).map((one) =>
      one.status === 'waiting' ? { ...one, status: 'running' } : one,
    );
  return now;
};

it('the demo finishes, whatever happens on the way', () => {
  expect(run(false).every(({ status }) => status === 'done')).toBe(true);
  expect(new Set(run(true).map(({ status }) => status))).toEqual(new Set(['done', 'failed']));
});
