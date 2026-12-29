import type { Box } from '@/registry/core/box';
import type { Pin } from './pin-notes.types';

/** Changes, adds or, without words, removes the note of one part. */
export function withNote(pins: readonly Pin[], target: string, text: string): readonly Pin[] {
  const note = text.trim();
  if (note === '') return pins.filter((pin) => pin.target !== target);
  if (pins.some((pin) => pin.target === target))
    return pins.map((pin) => (pin.target === target ? { target, note } : pin));
  return [...pins, { target, note }];
}

/** What a part says and how large it is, so an agent finds the right one. */
export interface Part {
  text: string;
  width: number;
  height: number;
}

const short = (text: string) => {
  const line = text.replaceAll(/\s+/g, ' ').trim();
  return line.length > 60 ? `${line.slice(0, 59)}…` : line;
};

/** All notes as Markdown. */
export function promptOf(
  label: string,
  pins: readonly Pin[],
  partOf: (target: string) => Part | null,
): string {
  const notes = pins.map(({ target, note }, at) => {
    const part = partOf(target);
    const text = part && short(part.text);
    return [
      `## ${at + 1}. ${target}`,
      ...(text ? [`- Text: “${text}”`] : []),
      ...(part ? [`- Size: ${Math.round(part.width)} × ${Math.round(part.height)} px`] : []),
      `- Change: ${note.replaceAll(/\s*\n\s*/g, ' ')}`,
    ].join('\n');
  });
  return [`# Changes for ${label}`, ...notes].join('\n\n');
}

export const NOTE = { width: 264, height: 158, gap: 10 } as const;
/** So much of a note may stand over the top edge, before it would cover its own part. */
const OVER = 28;

/** Below its part, or above it, or over it: wherever the whole note fits. */
export function placeNote(part: Box, room: { width: number; height: number }) {
  const x = part.x + part.width / 2 - NOTE.width / 2;
  const left = Math.max(0, Math.min(x, room.width - NOTE.width));
  const below = part.y + part.height + NOTE.gap;
  const above = part.y - NOTE.gap - NOTE.height;
  if (below + NOTE.height <= room.height) return { left, top: below, from: 'top' } as const;
  if (above >= -OVER) return { left, top: above, from: 'bottom' } as const;
  return { left, top: Math.max(0, room.height - NOTE.height - NOTE.gap), from: 'bottom' } as const;
}
