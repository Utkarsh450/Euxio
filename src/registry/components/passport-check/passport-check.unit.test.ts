import { expect, it } from 'vitest';
import { machineLines } from './passport-check.lines';

const person = {
  surname: 'Ångström-Lee',
  givenNames: 'Mina Rose',
  number: 'U48 21',
  country: 'Utopia',
  countryCode: 'uto',
  born: '',
  expires: '',
};

it('writes both lines in the letters machines know, always as long', () => {
  const [name, number] = machineLines(person);
  expect(name).toBe('P<UTOANGSTROM<LEE<<MINA<ROSE<<');
  expect(number).toMatch(/^U48<21<UTO<+$/);
  expect([name.length, number.length]).toEqual([30, 30]);
});

it('cuts a name that is too long', () => {
  expect(machineLines({ ...person, surname: 'X'.repeat(60) })[0]).toHaveLength(30);
});
