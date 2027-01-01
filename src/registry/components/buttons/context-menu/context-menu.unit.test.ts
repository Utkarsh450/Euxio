import { expect, it } from 'vitest';
import { isMenuKey, rowForKey } from './context-menu.keys';
import { placeMenu, placeSubmenu } from './context-menu.place';

const view = { width: 1000, height: 600 };
const menu = { width: 200, height: 300 };

it('opens at the pointer, down and to the right', () => {
  expect(placeMenu({ x: 100, y: 50 }, menu, view)).toEqual({
    left: 100,
    top: 50,
    origin: 'top left',
  });
});

it('turns around at the edges', () => {
  expect(placeMenu({ x: 950, y: 580 }, menu, view)).toEqual({
    left: 750,
    top: 280,
    origin: 'bottom right',
  });
});

it('stays on a screen without room on either side', () => {
  const { left, top } = placeMenu({ x: 150, y: 200 }, menu, { width: 300, height: 340 });
  expect([left, top]).toEqual([8, 8]);
});

it('opens a submenu where there is room', () => {
  const row = { left: 100, right: 300, top: 50 };
  expect(placeSubmenu(row, menu, view)).toEqual({ side: 'right', shift: 0, slide: 0 });
  expect(placeSubmenu({ left: 750, right: 950, top: 400 }, menu, view)).toEqual({
    side: 'left',
    shift: -108,
    slide: 0,
  });
});

it('covers a part of the menu on a phone, where neither side has room', () => {
  const phone = { width: 375, height: 700 };
  const { side, slide } = placeSubmenu({ left: 14, right: 220, top: 50 }, menu, phone);
  expect(side).toBe('right');
  expect(220 + slide + menu.width).toBe(phone.width - 8);
});

it.each([
  ['ArrowDown', -1, 0],
  ['ArrowUp', -1, 2],
  ['ArrowDown', 2, 0],
  ['c', -1, 0],
  ['c', 0, 2],
  ['C', 2, 0],
  ['x', 0, undefined],
  [' ', 0, undefined],
  ['Enter', 0, undefined],
])('%s from row %i goes to %s', (key, now, next) => {
  const items = [{ label: 'Copy' }, { label: 'Share' }, { label: 'Crop' }];
  expect(rowForKey(key, now, items)).toBe(next);
});

it('knows the keys for a menu', () => {
  expect(isMenuKey({ key: 'F10', shiftKey: true })).toBe(true);
  expect(isMenuKey({ key: 'F10', shiftKey: false })).toBe(false);
  expect(isMenuKey({ key: 'ContextMenu', shiftKey: false })).toBe(true);
});
