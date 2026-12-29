import { expect, it } from 'vitest';
import { readSiteAddress } from './site-address';

it('keeps only the start of the address', () => {
  expect(readSiteAddress('https://name.com/')).toBe('https://name.com');
  expect(readSiteAddress('https://name.com/docs?x=1')).toBe('https://name.com');
});

it('knows when there is none yet, and refuses what is no address', () => {
  expect(readSiteAddress(undefined)).toBeNull();
  expect(readSiteAddress('')).toBeNull();
  expect(() => readSiteAddress('name.com')).toThrow('VITE_SITE_URL');
});
