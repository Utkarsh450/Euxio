import { describe, expect, it } from 'vitest';
import { closest } from './library.ts';
import { installArguments } from './packages.ts';
import { findManager, loadsTailwind } from './project.ts';
import { darkSelector, linkTheme, themeFor } from './theme.ts';

describe('colors', () => {
  const template =
    ':root {\n  --a: 1;\n}\n\n/* dark:start */\n.dark {\n  --a: 2;\n}\n/* dark:end */\n\n@theme {}\n';

  it('follow the system, or the way the project switches', () => {
    expect(darkSelector("@import 'tailwindcss';")).toBeNull();
    expect(darkSelector('@custom-variant dark (&:is(.dark *));')).toBe('.dark');
    expect(darkSelector('@custom-variant dark (&:where(.night, .night *));')).toBe('.night');
    expect(
      darkSelector('@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));'),
    ).toBe('[data-theme=dark]');
    expect(themeFor(template, '')).toContain(
      '@media (prefers-color-scheme: dark) {\n  :root {\n    --a: 2;\n  }\n}\n',
    );
    const own = themeFor(template, '@custom-variant dark (&:is(.dark *));');
    expect(own).toContain('.dark {\n  --a: 2;\n}\n');
    expect(own).not.toContain('dark:start');
  });

  it('are linked once, before the colors people set', () => {
    const css = '@import "tailwindcss";\n:root { --card: red; }\n';
    const theme = '/app/src/components/interaction-core/theme.css';
    const linked = linkTheme(css, '/app/src/index.css', theme);
    expect(linked).toBe(
      '@import "tailwindcss";\n@import \'./components/interaction-core/theme.css\';\n:root { --card: red; }\n',
    );
    expect(linkTheme(linked, '/app/src/index.css', theme)).toBe(linked);
    expect(linkTheme(css, '/app/src/styles/a.css', theme)).toContain("'../components/");
  });
});

it('recognizes a style sheet with Tailwind CSS 4', () => {
  expect(loadsTailwind("@import 'tailwindcss';")).toBe(true);
  expect(loadsTailwind('@import url("tailwindcss") prefix(tw);')).toBe(true);
  expect(loadsTailwind('@tailwind base;')).toBe(false);
});

it('guesses what people meant, but not wildly', () => {
  const names = ['dock', 'toast', 'date-picker', 'card-stack'];
  expect(closest('dcok', names)).toBe('dock');
  expect(closest('datepicker', names)).toBe('date-picker');
  expect(closest('stack', names)).toBe('card-stack');
  expect(closest('spreadsheet', names)).toBeNull();
});

it('uses the package manager that started it when there is no lock file', () => {
  expect(findManager('/', 'pnpm/11.0.0 node/v26')).toBe('pnpm');
  expect(findManager('/', 'something/1')).toBe('npm');
  expect(installArguments('npm', ['a@1'])).toEqual(['install', 'a@1']);
  expect(installArguments('bun', ['a@1'])).toEqual(['add', 'a@1']);
});
