import type { TodoWidgetItem } from './todo-widget.types';

export function progressOf(items: readonly TodoWidgetItem[]) {
  const done = items.filter((item) => item.done).length;
  return { left: items.length - done, part: items.length > 0 ? done / items.length : 0 };
}
