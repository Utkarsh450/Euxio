import { expect, it } from 'vitest';
import { announce, clockText } from './agent-approval.logic';

const ask = { title: 'Delete 3 rows', status: 'waiting' } as const;

it.each([
  [90, '1:30'],
  [9.2, '0:10'],
  [0, '0:00'],
  [-4, '0:00'],
  [3600, '60:00'],
])('writes %d seconds as %s', (seconds, text) => {
  expect(clockText(seconds)).toBe(text);
});

it('says who asks, what for, and that it is risky', () => {
  const agent = { id: 'a', name: 'Builder', color: 'black' };
  expect(announce({ ...ask, agent, danger: true })).toBe(
    'Builder needs your approval: Delete 3 rows. Risky',
  );
});

it('does not say every second, only that the time runs out', () => {
  const heard = Array.from({ length: 91 }, (_, second) =>
    announce({ ...ask, expiresIn: 90 - second }),
  );
  expect(new Set(heard).size).toBe(2);
  expect(heard.at(-1)).toContain('Less than 30 seconds left');
});

it('says what became of it', () => {
  expect(announce({ ...ask, pending: 'approve' })).toBe('Approving');
  expect(announce({ ...ask, error: 'No connection' })).toBe('Did not work: No connection');
  expect(announce({ ...ask, status: 'expired' })).toBe('Expired: Delete 3 rows');
  expect(announce({ ...ask, status: 'approved', error: 'Old' })).toBe('Approved: Delete 3 rows');
});
