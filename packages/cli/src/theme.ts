import path from 'node:path';

/** What puts an element in dark mode in this project, or null when it follows the system. */
export function darkSelector(css: string): string | null {
  const own = /@custom-variant\s+dark\s*([^;]+);/.exec(css)?.[1];
  if (own === undefined) return null;
  return /\[data-[^\]]+\]|\.[\w-]+/.exec(own)?.[0] ?? '.dark';
}

/** Fills in how this project switches to dark mode. */
export function themeFor(template: string, css: string): string {
  const dark = darkSelector(css);
  return template.replace(
    /\/\* dark:start \*\/\n\.dark \{\n([\s\S]*?)\}\n\/\* dark:end \*\/\n/,
    (_, values: string) =>
      dark === null
        ? `@media (prefers-color-scheme: dark) {\n  :root {\n${values.replaceAll(/^/gm, '  ').trimEnd()}\n  }\n}\n`
        : `${dark} {\n${values}}\n`,
  );
}

/**
 * Loads our colors right after Tailwind CSS. Colors people set themselves come later, so they win.
 * Returns the same text when nothing has to change.
 */
export function linkTheme(css: string, styles: string, theme: string): string {
  const relative = path.relative(path.dirname(styles), theme).split(path.sep).join('/');
  const address = relative.startsWith('.') ? relative : `./${relative}`;
  if (css.includes(`'${address}'`) || css.includes(`"${address}"`)) return css;
  return css.replace(
    /@import\s+(?:url\(\s*)?['"]tailwindcss['"][^;]*;/,
    (line) => `${line}\n@import '${address}';`,
  );
}
