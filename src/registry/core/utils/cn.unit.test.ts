import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('lets later classes override earlier ones', () => {
    expect(cn('px-2 text-sm', 'px-4')).toBe('text-sm px-4');
  });

  it('skips empty values', () => {
    expect(cn('p-2', false, null, undefined)).toBe('p-2');
  });
});
