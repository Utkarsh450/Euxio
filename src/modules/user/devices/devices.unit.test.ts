import { expect, it } from 'vitest';
import { readPage } from './devices.api';
import { activity, deviceName } from './devices.format';
import type { Device } from './devices.types';

const now = Date.parse('2026-12-27T12:00:00Z');
const phone: Device = {
  id: '1',
  browser: 'Safari',
  system: 'iPhone',
  kind: 'phone',
  current: false,
  createdAt: '2026-12-20T12:00:00Z',
  lastSeenAt: '2026-12-27T12:00:00Z',
};

it('names a device with what is known', () => {
  expect(deviceName(phone)).toBe('Safari on iPhone');
  expect(deviceName({ ...phone, browser: null })).toBe('iPhone');
  expect(deviceName({ ...phone, browser: null, system: null })).toBe('Unknown device');
});

it.each([
  ['2026-12-27T11:55:00Z', 'Active now'],
  ['2026-12-27T11:30:00Z', 'Active 30 minutes ago'],
  ['2026-12-27T09:10:00Z', 'Active 2 hours ago'],
  ['2026-12-26T11:00:00Z', 'Active yesterday'],
  ['2026-12-10T12:00:00Z', 'Active 17 days ago'],
  // The clock of this computer may be behind.
  ['2026-12-27T12:03:00Z', 'Active now'],
])('says when a device was last here: %s', (lastSeenAt, text) => {
  expect(activity({ ...phone, lastSeenAt }, now)).toBe(`${text} · Logged in Dec 20, 2026`);
});

it('leaves out what is not a device, and refuses an answer without a list', () => {
  const page = readPage({
    devices: [phone, { id: 2 }, null, { ...phone, kind: 'fridge' }],
    next: 'x',
  });
  expect(page.devices.map(({ kind }) => kind)).toEqual(['phone', 'unknown']);
  expect(page.next).toBe('x');
  expect(() => readPage({ error: 'no' })).toThrow('no devices');
});
