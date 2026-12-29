import { expect, it } from 'vitest';
import { hiddenEdges } from './create-menu.reveal';

const button = { width: 100, height: 44 };
const menu = { width: 224, height: 188 };

it.each([
  ['start', { left: 0, right: 124, bottom: 144 }],
  ['center', { left: 62, right: 62, bottom: 144 }],
  ['end', { left: 124, right: 0, bottom: 144 }],
] as const)('leaves a button-sized piece at the %s', (align, expected) => {
  expect(hiddenEdges(button, menu, align)).toEqual(expected);
});

it('hides nothing when the button is bigger than the menu', () => {
  expect(hiddenEdges({ width: 300, height: 300 }, menu, 'center')).toEqual({
    left: 0,
    right: 0,
    bottom: 0,
  });
});
