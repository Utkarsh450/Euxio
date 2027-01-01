import type { ContextPart } from './agent-context.types';

export const usedBy = (parts: readonly ContextPart[]) =>
  parts.reduce((sum, { tokens }) => sum + Math.max(0, tokens), 0);

/** 900 stays "900", 14200 becomes "14.2k" and 200000 "200k". */
export function tokenText(tokens: number): string {
  if (tokens < 1000) return String(Math.round(tokens));
  const thousands = tokens / 1000;
  if (thousands < 1000) return `${Number(thousands.toFixed(thousands < 100 ? 1 : 0))}k`;
  return `${Number((thousands / 1000).toFixed(1))}M`;
}

export type RoomState = 'fine' | 'tight' | 'over';
export function roomState(used: number, limit: number, warnAt: number): RoomState {
  if (used > limit) return 'over';
  return used >= limit * warnAt ? 'tight' : 'fine';
}

/** The width of each part in percent. Too much shrinks together, so the bar never breaks. */
export function sharesOf(parts: readonly ContextPart[], limit: number): readonly number[] {
  const whole = Math.max(1, limit, usedBy(parts));
  return parts.map(({ tokens }) => (Math.max(0, tokens) / whole) * 100);
}
