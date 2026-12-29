import { expect, it } from 'vitest';
import { checkDraft } from './inline-edit.draft';

const validate = (value: string) => (value ? undefined : 'Enter a name');

it.each([
  [' Acme ', { type: 'unchanged' }],
  [' Acme Labs ', { type: 'save', value: 'Acme Labs' }],
  ['   ', { type: 'invalid', message: 'Enter a name' }],
])('checks %j', (draft, expected) => {
  expect(checkDraft(draft, 'Acme', validate)).toEqual(expected);
});
