import { statusWords } from '@/registry/core/agent-status';
import type { ToolCall } from './agent-tool-call.types';

const plural = (count: number) => `${count} ${count === 1 ? 'tool' : 'tools'}`;

/** "3 tools", or "read_file 60 times" when it was always the same one. */
const used = (calls: readonly ToolCall[], names: number) =>
  names === 1 && calls.length > 1
    ? `Used ${calls[0]?.name} ${calls.length} times`
    : `Used ${plural(calls.length)}`;

/** All calls in a few words. */
export function summaryOf(calls: readonly ToolCall[]) {
  const failed = calls.filter(({ status }) => status === 'failed');
  const settled = calls.filter(({ status }) => status === 'done').length + failed.length;
  const running = calls.find(({ status }) => status === 'running');
  const finished = settled === calls.length;
  // Every tool once, however often it was used.
  const tools = [...new Map(calls.map((call) => [call.name, call])).values()];
  const end = used(calls, tools.length);
  const words = finished ? end : `Using ${running?.name ?? 'tools'}`;
  const seconds = calls.reduce((all, { duration = 0 }) => all + duration, 0);
  return {
    words: failed.length > 0 && !finished ? `Used ${settled} of ${plural(calls.length)}` : words,
    seconds,
    kinds: tools.slice(0, 3),
    failed: failed.length,
    /** Nothing left to look at. */
    over: finished && failed.length === 0,
    /** For screen readers: failures and the end, not every call on the way. */
    spoken: failed[0]
      ? `${failed[0].name}: ${statusWords.failed}. ${failed[0].error ?? ''}`
      : finished
        ? end
        : 'Using tools',
  };
}
