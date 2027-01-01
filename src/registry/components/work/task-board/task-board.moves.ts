import type { TaskCard, TaskColumn } from './task-board.types';

export interface Spot {
  columnId: string;
  index: number;
}
type Columns = readonly TaskColumn[];

export function spotOf(columns: Columns, id: string): Spot | null {
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === id);
    if (index >= 0) return { columnId: column.id, index };
  }
  return null;
}

export const cardOf = (columns: Columns, id: string): TaskCard | undefined =>
  columns.flatMap(({ cards }) => cards).find((card) => card.id === id);

export const sameSpot = (a: Spot | null, b: Spot | null) =>
  a?.columnId === b?.columnId && a?.index === b?.index;

/** Takes the card out and puts it in its new spot. The index counts without the card itself. */
export function moveCard(columns: Columns, id: string, to: Spot): Columns {
  const card = cardOf(columns, id);
  if (!card || !columns.some((column) => column.id === to.columnId)) return columns;
  return columns.map((column) => {
    const others = column.cards.filter((other) => other.id !== id);
    if (column.id !== to.columnId) {
      return others.length === column.cards.length ? column : { ...column, cards: others };
    }
    return { ...column, cards: others.toSpliced(to.index, 0, card) };
  });
}

/**
 * Where a dragged card lands, from the heights of the other cards. It ignores the gap that is
 * open right now, so the cards cannot flicker back and forth under a still pointer.
 */
export function dropIndex(heights: readonly number[], gap: number, y: number): number {
  let top = 0;
  for (const [index, height] of heights.entries()) {
    if (y < top + height / 2) return index;
    top += height + gap;
  }
  return heights.length;
}

export interface MoveOption {
  label: string;
  to: Spot;
}

/** The same moves as dragging, for the menu. */
export function movesFor(columns: Columns, id: string): readonly MoveOption[] {
  const from = spotOf(columns, id);
  const column = columns.find((other) => other.id === from?.columnId);
  if (!from || !column) return [];
  const { columnId, index } = from;
  return [
    ...(index > 0 ? [{ label: 'Move up', to: { columnId, index: index - 1 } }] : []),
    ...(index < column.cards.length - 1
      ? [{ label: 'Move down', to: { columnId, index: index + 1 } }]
      : []),
    ...columns
      .filter((other) => other.id !== columnId)
      .map((other) => ({ label: `Move to ${other.title}`, to: { columnId: other.id, index: 0 } })),
  ];
}

/** Read aloud after a move. */
export function moveText(columns: Columns, id: string): string {
  const spot = spotOf(columns, id);
  const column = columns.find((other) => other.id === spot?.columnId);
  if (!spot || !column) return '';
  const place = `position ${spot.index + 1} of ${column.cards.length}`;
  return `${cardOf(columns, id)?.title ?? ''} moved to ${column.title}, ${place}`;
}
