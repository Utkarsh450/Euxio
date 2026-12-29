import type { AgendaEvent } from './agenda-widget.types';

export const timeText = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`;

/** Where the line stands: the event, and how far into it. Between two events it waits before the next. */
export function lineAt(events: readonly AgendaEvent[], now: number) {
  const index = events.findIndex(({ to }) => now < to);
  const event = events[index];
  if (!event) return { index: events.length - 1, part: 1, isOn: false };
  const part = Math.max(0, (now - event.from) / Math.max(1, event.to - event.from));
  return { index, part, isOn: now >= event.from };
}
