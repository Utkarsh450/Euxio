import { expect, it } from 'vitest';
import { lineOf } from './incoming-call.logic';

it('says what is going on', () => {
  expect(lineOf('ringing', 'Video call', '0:00')).toBe('Video call');
  expect(lineOf('talking', 'Video call', '0:12')).toBe('0:12');
  expect(lineOf('ended', 'Video call', '0:12')).toBe('Call ended');
});
