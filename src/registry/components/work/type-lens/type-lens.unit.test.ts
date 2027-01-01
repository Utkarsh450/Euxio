import { expect, it } from 'vitest';
import { cssOf, factsOf, familyName, gradeOf, type Reading } from './type-lens.logic';

const reading: Reading = {
  family: '"Inter", sans-serif',
  size: 20,
  line: 30,
  weight: 600,
  spacing: -0.5,
  color: [118, 118, 118],
  ground: [255, 255, 255],
};

it('names fonts so people know them', () => {
  expect(familyName('"Inter Variable", sans-serif')).toBe('Inter Variable');
  expect(familyName('-apple-system, sans-serif')).toBe('System');
  expect(familyName('ui-monospace, Menlo')).toBe('System mono');
});

it('grades contrast by the size of the text, and never rounds up', () => {
  expect(gradeOf(reading)).toEqual({ ratio: '4.5', word: 'Good', passes: true });
  expect(gradeOf({ ...reading, color: [119, 119, 119] })).toMatchObject({
    ratio: '4.4',
    passes: false,
  });
  expect(gradeOf({ ...reading, color: [119, 119, 119], size: 24 })).toMatchObject({ passes: true });
  expect(gradeOf({ ...reading, color: [0, 0, 0] })).toMatchObject({ ratio: '21', word: 'Great' });
  expect(gradeOf({ ...reading, ground: null })).toBeNull();
});

it('writes line height and spacing relative to the size', () => {
  expect(factsOf(reading).map(({ value }) => value)).toEqual(['20 px', '1.5', '600', '-0.025 em']);
  expect(factsOf({ ...reading, line: null, spacing: 0 })[1]?.value).toBe('Auto');
  expect(cssOf(reading)).toBe(
    'font: 600 20px/1.5 "Inter", sans-serif;\nletter-spacing: -0.025em;\ncolor: #767676;',
  );
});
