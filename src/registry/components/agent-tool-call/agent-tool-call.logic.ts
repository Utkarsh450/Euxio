import { statusWords } from '@/registry/core/agent-status';
import type { AgentToolCallProps } from './agent-tool-call.types';

/** 0.04, 1.5, 42 and 75 become "<0.1 s", "1.5 s", "42 s" and "1 m 15 s". */
export function durationText(seconds: number): string {
  if (seconds <= 0) return '0 s';
  if (seconds < 0.1) return '<0.1 s';
  if (seconds < 9.95) return `${seconds.toFixed(1)} s`;
  const all = Math.round(seconds);
  return all < 60 ? `${all} s` : `${Math.floor(all / 60)} m ${all % 60} s`;
}

/** Text as it is, everything else as JSON. What cannot be JSON is still shown, never thrown. */
export function valueText(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return 'This value cannot be shown';
  }
}

/** Names and values of a plain object, or nothing if it is anything else. */
export function fieldsOf(value: unknown): (readonly [name: string, text: string])[] | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const fields = Object.entries(value);
  if (fields.length === 0) return undefined;
  return fields.map(([name, field]) => [name, valueText(field)] as const);
}

/** For screen readers: only when its state changes, not while it counts. */
export function announce({
  name,
  status,
  error,
}: Pick<AgentToolCallProps, 'name' | 'status' | 'error'>): string {
  if (status === 'queued') return '';
  return `${name}: ${statusWords[status]}${status === 'failed' && error ? `. ${error}` : ''}`;
}
