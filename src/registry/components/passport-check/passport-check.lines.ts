import type { PassportPerson } from './passport-check.types';

const LINE = 30;
const machine = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .replaceAll(/[^A-Z0-9]+/g, '<');
const fill = (text: string) => text.padEnd(LINE, '<').slice(0, LINE);

/** The two lines at the bottom that machines read. Shorter than real ones, so they fit the page. */
export function machineLines({ surname, givenNames, number, countryCode }: PassportPerson) {
  const code = machine(countryCode).slice(0, 3);
  return [
    fill(`P<${code}${machine(surname)}<<${machine(givenNames)}`),
    fill(`${machine(number)}<${code}`),
  ] as const;
}
