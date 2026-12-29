import { describe, expect, it } from 'vitest';
import { dropIndex, moveCard, movesFor, moveText, sameSpot, spotOf } from './task-board.moves';

const card = (id: string) => ({ id, title: id.toUpperCase() });
const columns = [
  { id: 'todo', title: 'To do', cards: [card('a'), card('b'), card('c')] },
  { id: 'done', title: 'Done', cards: [card('d')] },
];
const ids = (result: ReturnType<typeof moveCard>) =>
  result.map(({ cards }) => cards.map(({ id }) => id).join(''));

describe('moveCard', () => {
  it.each([
    ['a', 'todo', 2, ['bca', 'd']],
    ['c', 'todo', 0, ['cab', 'd']],
    ['b', 'done', 1, ['ac', 'db']],
    ['b', 'done', 9, ['ac', 'db']],
    ['b', 'todo', 1, ['abc', 'd']],
  ])('puts %s in %s at %i', (id, columnId, index, result) => {
    expect(ids(moveCard(columns, id, { columnId, index }))).toEqual(result);
  });

  it('never loses a card when something is unknown', () => {
    expect(moveCard(columns, 'x', { columnId: 'done', index: 0 })).toBe(columns);
    expect(moveCard(columns, 'a', { columnId: 'x', index: 0 })).toBe(columns);
  });

  it('gives the same result when it runs twice', () => {
    const to = { columnId: 'done', index: 0 };
    const once = moveCard(columns, 'a', to);
    expect(ids(moveCard(once, 'a', to))).toEqual(ids(once));
  });
});

it.each([
  [-50, 0],
  [20, 0],
  [30, 1],
  [87, 1],
  [89, 2],
  [500, 2],
])('drops at height %i before card %i', (y, index) => {
  expect(dropIndex([50, 60], 8, y)).toBe(index);
});

it('offers only moves that change something', () => {
  expect(movesFor(columns, 'a').map(({ label }) => label)).toEqual(['Move down', 'Move to Done']);
  expect(movesFor(columns, 'c').map(({ label }) => label)).toEqual(['Move up', 'Move to Done']);
  expect(movesFor(columns, 'd').map(({ label }) => label)).toEqual(['Move to To do']);
  expect(movesFor(columns, 'x')).toEqual([]);
});

it('says where a card is', () => {
  expect(moveText(columns, 'b')).toBe('B moved to To do, position 2 of 3');
  expect(moveText(columns, 'x')).toBe('');
  expect(sameSpot(spotOf(columns, 'b'), { columnId: 'todo', index: 1 })).toBe(true);
});
