export const frameworks = [
  { value: 'react', label: 'React' },
  { value: 'next', label: 'Next.js' },
  { value: 'laravel', label: 'Laravel' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'angular', label: 'Angular' },
  { value: 'vanilla', label: 'JavaScript' },
  { value: 'page', label: 'HTML page' },
] as const;
export type Framework = (typeof frameworks)[number]['value'];

export const isFramework = (value: unknown): value is Framework =>
  frameworks.some((one) => one.value === value);

/** What people should know before they choose. */
export function frameworkNote(framework: Framework): string | null {
  if (framework === 'react') return null;
  if (framework === 'next')
    return 'It works in the app folder as it is: the files say themselves that they run in the browser.';
  if (framework === 'laravel') {
    return 'This is for Blade pages. With the React, Vue or Svelte starter kit, choose that tab instead.';
  }
  if (framework === 'page') {
    return 'The same install command, in a folder without package.json. It needs no build tool and no Tailwind CSS, so set sizes with your own classes.';
  }
  return 'The same install command: it sees what your project uses. React comes along as a package and runs only inside the component.';
}
