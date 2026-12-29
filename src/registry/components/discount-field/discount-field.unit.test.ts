import { expect, it } from 'vitest';
import { cleanCode } from './discount-field.code';

it('ignores case and spaces', () => {
  expect(cleanCode('  team 25 ')).toBe('TEAM25');
  expect(cleanCode('   ')).toBe('');
});
