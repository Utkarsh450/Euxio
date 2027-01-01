import { expect, it } from 'vitest';
import { summaryOf } from './agent-tool-call.summary';
import type { ToolCall } from './agent-tool-call.types';

const call = (name: string, status: ToolCall['status'], duration?: number): ToolCall => ({
  id: `${name}-${status}`,
  name,
  status,
  duration,
  error: 'No answer',
});

it('says what is used now, and at the end how many', () => {
  const now = summaryOf([call('a', 'done', 1), call('b', 'running', 0.5), call('c', 'queued')]);
  expect(now).toMatchObject({ words: 'Using b', seconds: 1.5, over: false, failed: 0 });
  const end = summaryOf([call('a', 'done', 1), call('b', 'done', 2)]);
  expect(end).toMatchObject({ words: 'Used 2 tools', seconds: 3, over: true });
  expect(summaryOf([call('a', 'done')]).words).toBe('Used 1 tool');
});

it('names a tool that was used again and again', () => {
  const end = summaryOf(Array.from({ length: 60 }, () => call('read', 'done')));
  expect(end.words).toBe('Used read 60 times');
  expect(end.kinds).toHaveLength(1);
});

it('is not over while something failed', () => {
  const failed = summaryOf([call('a', 'done'), call('b', 'failed'), call('c', 'queued')]);
  expect(failed).toMatchObject({ words: 'Used 2 of 3 tools', failed: 1, over: false });
  expect(failed.spoken).toBe('b: Failed. No answer');
  expect(summaryOf([call('b', 'failed')]).over).toBe(false);
});

it('speaks once at the start and once at the end, not for every call', () => {
  const heard = Array.from({ length: 61 }, (_, done) =>
    summaryOf(
      Array.from({ length: 60 }, (__, at) =>
        call(`t${at}`, at < done ? 'done' : at === done ? 'running' : 'queued'),
      ),
    ),
  ).map(({ spoken }) => spoken);
  expect([...new Set(heard)]).toEqual(['Using tools', 'Used 60 tools']);
});
