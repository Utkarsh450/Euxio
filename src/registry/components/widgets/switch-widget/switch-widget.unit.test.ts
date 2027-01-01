import { expect, it } from 'vitest';
import { statusOf } from './switch-widget.logic';

it('says more only while it is on', () => {
  expect(statusOf(true, 'Studio')).toBe('On, Studio');
  expect(statusOf(true, undefined)).toBe('On');
  expect(statusOf(false, 'Studio')).toBe('Off');
});
