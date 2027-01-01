import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { serveBrotli } from './scripts/build/brotli/serve.ts';

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), serveBrotli()],
  // Read by scripts/build/write-site-files.ts, which then removes it.
  build: { manifest: true },
  // Checks write the finished website there, which must not reload the page you look at.
  server: { watch: { ignored: ['**/build/**'] } },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
