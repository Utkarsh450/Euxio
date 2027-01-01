import { expect, it } from 'vitest';
import { peekTop } from './library-nav.peek';

it('keeps the picture beside its row, and inside the sidebar', () => {
  expect(peekTop({ middle: 400, height: 260, room: 800 })).toBe(270);
  expect(peekTop({ middle: 20, height: 260, room: 800 })).toBe(0);
  expect(peekTop({ middle: 790, height: 260, room: 800 })).toBe(540);
});
