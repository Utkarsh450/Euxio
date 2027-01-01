import type { Framework } from '@/modules/library/frameworks';

export interface SetupPart {
  /** What this does, or the file it belongs in. */
  label: string;
  code: string;
}

const viteStyles: SetupPart = { label: 'src/index.css', code: "@import 'tailwindcss';" };
const createVite = (template: string): SetupPart => ({
  label: 'Create the project',
  code: `npm create vite@latest my-app -- --template ${template}`,
});
const viteTailwind: SetupPart = {
  label: 'Add Tailwind CSS',
  code: 'npm install tailwindcss @tailwindcss/vite',
};
const viteConfig = (line: string, plugin: string): SetupPart => ({
  label: 'vite.config.ts',
  code: `import tailwindcss from '@tailwindcss/vite';
${line}import { defineConfig } from 'vite';

export default defineConfig({ plugins: [tailwindcss()${plugin}] });`,
});

/** From nothing to a project that is ready. People who have one skip these. */
export const setups: Readonly<Record<Framework, readonly SetupPart[]>> = {
  react: [
    createVite('react-ts'),
    viteTailwind,
    viteConfig("import react from '@vitejs/plugin-react';\n", ', react()'),
    viteStyles,
  ],
  next: [
    {
      label: 'Create the project, with Tailwind CSS',
      code: 'npx create-next-app@latest my-app --tailwind',
    },
  ],
  laravel: [
    { label: 'Create the project. New ones have Tailwind CSS 4', code: 'laravel new my-app' },
    { label: 'Add its own packages', code: 'npm install' },
  ],
  vue: [
    createVite('vue-ts'),
    viteTailwind,
    viteConfig("import vue from '@vitejs/plugin-vue';\n", ', vue()'),
    { ...viteStyles, label: 'src/style.css' },
  ],
  svelte: [
    createVite('svelte-ts'),
    viteTailwind,
    viteConfig("import { svelte } from '@sveltejs/vite-plugin-svelte';\n", ', svelte()'),
    { ...viteStyles, label: 'src/app.css' },
  ],
  angular: [
    { label: 'Create the project', code: 'npx @angular/cli@latest new my-app --style css' },
    { label: 'Add Tailwind CSS', code: 'npm install tailwindcss @tailwindcss/postcss postcss' },
    { label: '.postcssrc.json', code: '{ "plugins": { "@tailwindcss/postcss": {} } }' },
    { ...viteStyles, label: 'src/styles.css' },
  ],
  vanilla: [
    createVite('vanilla-ts'),
    viteTailwind,
    viteConfig('', ''),
    { ...viteStyles, label: 'src/style.css' },
  ],
  page: [{ label: 'An empty folder is enough', code: 'mkdir my-page' }],
};

/** Where the files land. */
export const folders: Readonly<Record<Framework, string>> = {
  react: 'src/components',
  next: 'components, or src/components',
  laravel: 'resources/js/components',
  vue: 'src/components',
  svelte: 'src/components',
  angular: 'src/components',
  vanilla: 'src/components',
  page: 'components',
};

export const commands = [
  { command: 'add dock toast', text: 'Adds one or more components' },
  { command: 'add --all', text: 'Adds every component' },
  { command: 'list card', text: 'Finds components about a word' },
  { command: 'add dock --dry-run', text: 'Only says what would happen' },
  { command: 'add dock --path src/ui', text: 'Uses another folder' },
  { command: 'add dock --framework vue', text: 'Chooses the framework instead of looking' },
  { command: 'add dock --overwrite', text: 'Replaces files you changed' },
  { command: 'add dock --no-install', text: 'Leaves the packages to you' },
] as const;

export const answers = [
  {
    question: 'How do I update a component?',
    answer:
      'Run the same add command again. It brings our newer files and leaves every component you changed alone.',
  },
  {
    question: 'How do I use my own colors?',
    answer:
      'Set variables such as --primary, --card or --border in your own style sheet, below the imports. Yours always win over ours.',
  },
  {
    question: 'How does dark mode work?',
    answer:
      'It follows the way your project switches. If your style sheet has a dark variant, our colors use it. Otherwise they follow the system.',
  },
  {
    question: 'It says that no style sheet loads Tailwind CSS 4',
    answer:
      "One of your style sheets needs the line @import 'tailwindcss'. Tailwind CSS 3 writes @tailwind base instead, and must be updated first.",
  },
  {
    question: 'A component shows up without its styles',
    answer:
      'Load that style sheet in your app, and start the development server again after the first component.',
  },
] as const;
