import { describe, expect, it } from 'vitest';
import { overlap, placeCard } from './feature-tour.place';

const area = { x: 0, y: 0, width: 400, height: 600 };
const card = { width: 200, height: 120 };
const target = (x: number, y: number) => ({ x, y, width: 40, height: 40 });

describe('placeCard', () => {
  it('goes under the element, with the arrow at its middle', () => {
    expect(placeCard(target(180, 100), card, area)).toEqual({
      x: 100,
      y: 156,
      side: 'below',
      arrow: 100,
    });
  });

  it('goes above when there is no room under it', () => {
    expect(placeCard(target(180, 540), card, area)).toMatchObject({ y: 404, side: 'above' });
  });

  it('stays inside at the edges while the arrow keeps pointing', () => {
    expect(placeCard(target(0, 100), card, area)).toMatchObject({ x: 8, arrow: 24 });
    expect(placeCard(target(350, 100), card, area)).toMatchObject({ x: 192, arrow: 176 });
  });

  it('stays inside when it fits nowhere', () => {
    const { x, y } = placeCard(target(20, 40), card, { ...area, width: 150, height: 130 });
    expect([x, y]).toEqual([8, 8]);
  });
});

it('counts only the part of the page that is on screen', () => {
  const screen = { x: 0, y: 0, width: 300, height: 300 };
  expect(overlap({ x: -50, y: 100, width: 200, height: 900 }, screen)).toEqual({
    x: 0,
    y: 100,
    width: 150,
    height: 200,
  });
  expect(overlap({ x: 0, y: 500, width: 10, height: 10 }, screen).height).toBe(0);
});
