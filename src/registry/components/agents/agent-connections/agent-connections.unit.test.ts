import { expect, it } from 'vitest';
import type { ToolAccess } from './agent-connections.types';
import { statusText, toolsText } from './agent-connections.words';

const tools = (...accesses: readonly ToolAccess[]) =>
  accesses.map((access, index) => ({ id: String(index), name: `tool_${index}`, access }));

it('counts the tools an agent may use, and how many ask first', () => {
  expect(toolsText(tools('always', 'always'))).toBe('2 tools');
  expect(toolsText(tools('always', 'ask', 'never'))).toBe('2 tools, 1 asks first');
  expect(toolsText(tools('ask', 'ask'))).toBe('2 tools, 2 ask first');
  expect(toolsText(tools('never'))).toBe('All tools blocked');
  expect(toolsText([])).toBe('No tools');
});

it('says what is wrong instead of counting', () => {
  const server = { id: 'a', name: 'A', address: 'a.dev', icon: null, tools: tools('always') };
  expect(statusText({ ...server, status: 'on' })).toBe('1 tool');
  expect(statusText({ ...server, status: 'off' })).toBe('Off');
  expect(statusText({ ...server, status: 'failed', error: 'Key ran out' })).toBe('Key ran out');
  expect(statusText({ ...server, status: 'failed' })).toBe('No answer');
});
