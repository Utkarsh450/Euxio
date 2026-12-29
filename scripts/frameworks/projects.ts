import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { root, run } from '../registry/commands.ts';

export interface FrameworkProject {
  name: 'vue' | 'svelte' | 'angular' | 'vanilla' | 'next' | 'laravel';
  /** Runs our package. Each project uses another one, so all of them are tried. */
  manager?: 'pnpm' | 'bun';
  /** Where the built page is. */
  built: string;
  /** Creates a new project with Tailwind CSS, the way its own guide says. */
  create: (folder: string) => Promise<void>;
  /** Puts our small test page in it. */
  fill: (app: string) => Promise<void>;
}

const template = (name: string) =>
  readFile(path.join(root, 'scripts/frameworks', `${name}.txt`), 'utf8');

const viteProject = (
  name: 'vue' | 'svelte' | 'vanilla',
  page: string,
  plugin: string,
): FrameworkProject => ({
  name,
  built: 'dist',
  async create(folder) {
    const app = path.join(folder, `${name}-app`);
    await run(
      folder,
      'npm',
      'create',
      '--yes',
      'vite@latest',
      `${name}-app`,
      '--',
      '--template',
      `${name}-ts`,
    );
    await run(app, 'npm', 'install', 'tailwindcss@4', '@tailwindcss/vite@4');
  },
  async fill(app) {
    const [imported, used] = plugin.split('|');
    const content = await template(name);
    await Promise.all([
      writeFile(path.join(app, 'src', page), content),
      writeFile(path.join(app, 'src/style.css'), "@import 'tailwindcss';\n"),
      writeFile(path.join(app, 'src/app.css'), ''),
      writeFile(
        path.join(app, 'vite.config.ts'),
        `import tailwindcss from '@tailwindcss/vite';\n${imported}\nimport { defineConfig } from 'vite';\n\nexport default defineConfig({ plugins: [tailwindcss(), ${used}] });\n`,
      ),
    ]);
  },
});

const vue = viteProject('vue', 'App.vue', "import vue from '@vitejs/plugin-vue';|vue()");
const svelte = viteProject(
  'svelte',
  'App.svelte',
  "import { svelte } from '@sveltejs/vite-plugin-svelte';|svelte()",
);
const plain = viteProject('vanilla', 'main.ts', '|');
const vanilla: FrameworkProject = {
  ...plain,
  async fill(app) {
    await plain.fill(app);
    const settings = path.join(app, 'tsconfig.json');
    const [example, options] = await Promise.all([
      readFile(path.join(root, 'scripts/registry/fresh-app.tsx.txt'), 'utf8'),
      readFile(settings, 'utf8'),
    ]);
    await writeFile(
      path.join(app, 'src/all.tsx'),
      example.replaceAll("'@/components/", "'./components/"),
    );
    if (!options.includes('"jsx"')) {
      await writeFile(
        settings,
        options.replace('"compilerOptions": {', '"compilerOptions": {\n    "jsx": "react-jsx",'),
      );
    }
  },
};

const angular: FrameworkProject = {
  name: 'angular',
  built: 'dist/angular-app/browser',
  async create(folder) {
    await run(
      folder,
      'npx',
      '--yes',
      '@angular/cli@latest',
      'new',
      'angular-app',
      '--defaults',
      '--skip-git',
      '--skip-tests',
      '--style',
      'css',
      '--ssr',
      'false',
      '--ai-config',
      'none',
    );
    const app = path.join(folder, 'angular-app');
    await run(app, 'npm', 'install', 'tailwindcss@4', '@tailwindcss/postcss@4', 'postcss');
  },
  async fill(app) {
    await mkdir(path.join(app, 'src/app'), { recursive: true });
    const content = await template('angular');
    await Promise.all([
      writeFile(path.join(app, 'src/app/app.ts'), content),
      writeFile(path.join(app, 'src/styles.css'), "@import 'tailwindcss';\n"),
      writeFile(
        path.join(app, '.postcssrc.json'),
        JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }),
      ),
    ]);
  },
};

const next: FrameworkProject = {
  name: 'next',
  manager: 'pnpm',
  built: 'out',
  async create(folder) {
    await run(
      folder,
      'npx',
      '--yes',
      'create-next-app@latest',
      'next-app',
      '--ts',
      '--tailwind',
      '--app',
      '--no-src-dir',
      '--no-eslint',
      '--use-pnpm',
      '--disable-git',
      '--yes',
    );
  },
  async fill(app) {
    const settings = path.join(app, 'next.config.ts');
    const [content, config] = await Promise.all([template('next'), readFile(settings, 'utf8')]);
    await writeFile(path.join(app, 'app/page.tsx'), content);
    // The file also links Tailwind CSS, so the rest of it stays.
    if (!config.includes('output:')) {
      const exported = config
        .replace(/(: NextConfig = \{)/, "$1\n  output: 'export',")
        // A page without a server cannot use these two, and Next.js says so.
        .replace(/(cacheComponents|partialPrefetching): true/g, '$1: false');
      if (exported === config) throw new Error('next.config.ts looks different now');
      await writeFile(settings, exported);
    }
  },
};

/** PHP only prints the page, so a plain page that reads Vite's list of files, as `@vite` does, stands in for Blade. */
const laravel: FrameworkProject = {
  name: 'laravel',
  manager: 'bun',
  built: 'public',
  async create(folder) {
    const app = path.join(folder, 'laravel-app');
    await mkdir(path.join(app, 'resources/js'), { recursive: true });
    await mkdir(path.join(app, 'resources/css'), { recursive: true });
    await Promise.all([
      writeFile(path.join(app, 'artisan'), ''),
      writeFile(
        path.join(app, 'package.json'),
        JSON.stringify({ private: true, type: 'module', scripts: { build: 'vite build' } }),
      ),
    ]);
    await run(
      app,
      'bun',
      'add',
      '--dev',
      'vite',
      'laravel-vite-plugin',
      'tailwindcss@4',
      '@tailwindcss/vite@4',
    );
  },
  async fill(app) {
    const content = await template('vanilla');
    await mkdir(path.join(app, 'public'), { recursive: true });
    await Promise.all([
      writeFile(
        path.join(app, 'resources/js/app.ts'),
        content.replace("import './style.css';\n", '').replace(/\n\/\/ The check opens[^]*$/, ''),
      ),
      writeFile(path.join(app, 'resources/css/app.css'), "@import 'tailwindcss';\n"),
      writeFile(
        path.join(app, 'vite.config.js'),
        `import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [laravel({ input: ['resources/css/app.css', 'resources/js/app.ts'] }), tailwindcss()],
});
`,
      ),
      writeFile(
        path.join(app, 'public/index.html'),
        `<!doctype html><title>Laravel</title><div id="app"></div><script type="module">
const files = await (await fetch('/build/manifest.json')).json();
const sheet = Object.assign(document.createElement('link'), { rel: 'stylesheet' });
sheet.href = '/build/' + files['resources/css/app.css'].file;
document.head.append(sheet);
await import('/build/' + files['resources/js/app.ts'].file);
</script>`,
      ),
    ]);
  },
};

export const projects = [vue, svelte, angular, vanilla, next, laravel];
