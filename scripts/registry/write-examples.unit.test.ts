import { expect, it } from 'vitest';
import { examplesPage, inApp } from './write-examples';

it('points an example at the installed component', () => {
  expect(inApp('dock', "import { Dock } from '.';")).toBe(
    "import { Dock } from '../components/dock';",
  );
});

it('shows every example once', () => {
  const page = examplesPage(['dock', 'toast']);
  expect(page).toContain("import { Example as Example1 } from './examples/toast';");
  expect(page.match(/<Example\d \/>/g)).toEqual(['<Example0 />', '<Example1 />']);
});
