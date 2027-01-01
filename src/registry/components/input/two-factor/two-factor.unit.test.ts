import { encode } from 'uqr';
import { expect, it } from 'vitest';
import { BOX, frameOf, keyOf, stonesOf, WIDTH } from './two-factor.layout';

it('gives every dark square of the code a place in a box', () => {
  const { data } = encode('otpauth://totp/a?secret=JBSWY3DP', { ecc: 'M', border: 0 });
  const { stones, size } = stonesOf(data);
  expect(stones).toHaveLength(data.flat().filter(Boolean).length);
  for (const { to, delay } of stones) {
    expect(to.x).toBeGreaterThanOrEqual(0);
    expect(to.x + size / 2).toBeLessThanOrEqual(WIDTH);
    expect(to.y + size / 2).toBeLessThanOrEqual(BOX.height);
    expect(delay).toBeLessThanOrEqual(1);
  }
  expect(stonesOf([]).stones).toEqual([]);
});

it('puts the frame around the digit that comes next, and around all of them', () => {
  expect(frameOf('code', 0).x).toBe(0);
  expect(frameOf('code', 5).x + BOX.width).toBe(WIDTH);
  expect(frameOf('code', 'all').width).toBeGreaterThan(WIDTH);
});

it('reads the key for people who type it', () => {
  expect(keyOf('otpauth://totp/a?secret=JBSWY3DPEH&issuer=b')).toBe('JBSW Y3DP EH');
  expect(keyOf('otpauth://totp/a')).toBe('');
});
