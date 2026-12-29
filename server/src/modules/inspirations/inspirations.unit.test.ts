import { expect, it } from 'vitest';
import { webp } from '../../../tests/pictures.ts';
import { makeSlug, slugSchema } from '../../shared/slug.ts';
import { cleanUrl, isPicture, lineOf, PICTURE_BYTES } from './inspirations.input.ts';
import { dayOf, viewerOf } from './inspirations.viewer.ts';

it('keeps the address of a public website', () => {
  expect(cleanUrl('https://Ada.design/work/#top')).toBe('https://ada.design/work');
  expect(cleanUrl('https://ada.design')).toBe('https://ada.design');
  expect(cleanUrl('https://ada.design/a?b=1')).toBe('https://ada.design/a?b=1');
});

it.each([
  'http://ada.design',
  'javascript:alert(1)',
  'https://localhost/x',
  'https://127.0.0.1',
  'https://[::1]/',
  'https://printer.local',
  'https://me:secret@ada.design',
  'https://ada.design:8443',
  'https://intranet',
  'ada.design',
])('refuses the address %s', (url) => {
  expect(cleanUrl(url)).toBeNull();
});

it('looks into a picture instead of believing its name', () => {
  expect(isPicture(webp(), 'image/webp')).toBe(true);
  expect(isPicture(webp(), 'image/jpeg')).toBe(false);
  expect(isPicture(Buffer.alloc(200, '<svg onload=alert(1)>'), 'image/webp')).toBe(false);
  expect(isPicture(webp(PICTURE_BYTES + 1), 'image/webp')).toBe(false);
  // Only the beginning arrived.
  expect(isPicture(webp(400).subarray(0, 200), 'image/webp')).toBe(false);
});

it('takes one line of plain text', () => {
  const line = lineOf(2, 10);
  expect(line.parse('  Glass  ')).toBe('Glass');
  expect(line.parse('काँच')).toBe('काँच');
  for (const text of [' a ', 'far too long for it', 'two\nlines', 'a\u202Eb']) {
    expect(line.safeParse(text).success).toBe(false);
  }
});

it('makes a name for the address out of any title', () => {
  expect(makeSlug('Café & Bar!')).toMatch(/^cafe-bar-[0-9a-f]{8}$/);
  for (const title of ['काँच', '--', 'x'.repeat(60)]) {
    expect(slugSchema.safeParse(makeSlug(title)).success).toBe(true);
  }
  expect(makeSlug('Same')).not.toBe(makeSlug('Same'));
});

it('knows a person again only on the same day', () => {
  const day = dayOf(new Date('2027-01-31T23:59:59Z'));
  expect(day).toBe('2027-01-31');
  const viewer = viewerOf('secret', day, '203.0.113.1');
  expect(viewer).toHaveLength(16);
  expect(viewerOf('secret', day, '203.0.113.1')).toEqual(viewer);
  expect(viewerOf('secret', day, '203.0.113.2')).not.toEqual(viewer);
  expect(viewerOf('secret', '2027-02-01', '203.0.113.1')).not.toEqual(viewer);
  expect(viewerOf('other', day, '203.0.113.1')).not.toEqual(viewer);
});
