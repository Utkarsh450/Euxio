import { expect, it } from 'vitest';
import { cursorSchema, writeCursor } from './cursor.ts';

const place = { time: '1798400000123456', id: '0f0a2b1c-6f6e-4a52-9a5e-0d6c0f1f2a3b' };

it('reads back exactly what it wrote', () => {
  expect(cursorSchema.parse(writeCursor(place))).toEqual(place);
});

it.each([
  '',
  'nonsense',
  writeCursor({ ...place, id: '1' }),
  writeCursor({ ...place, time: 'now()' }),
])('refuses %j', (text) => {
  expect(cursorSchema.safeParse(text).success).toBe(false);
});
