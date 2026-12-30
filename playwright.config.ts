import { defineConfig } from '@playwright/test';

// GitHub's machines have no graphics card, so they draw only a few pictures a second.
const isOnGitHub = Boolean(process.env['GITHUB_ACTIONS']);

// Uses the installed Google Chrome, so no separate browser download is needed.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: isOnGitHub ? [['list'], ['github']] : 'list',
  // Tests that measure how smooth something looks run on our own computers.
  // There, one more try tells a slow moment from a real failure. The report names it as flaky.
  ...(isOnGitHub && { grepInvert: /@graphics/, timeout: 60_000, retries: 1 }),
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    permissions: ['microphone'],
    trace: 'retain-on-failure',
    // A pretend microphone that beeps, so recording is tested for real without a prompt.
    launchOptions: {
      args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    },
  },
  webServer: [
    {
      // On GitHub it is built once, for all parts of the tests.
      command: process.env['SITE_IS_BUILT'] ? 'pnpm preview' : 'pnpm build && pnpm preview',
      url: 'http://localhost:4173',
      env: { VITE_API_URL: 'http://localhost:4110', VITE_SITE_URL: 'https://library.test' },
      reuseExistingServer: false,
    },
    {
      // Our real server with a database of its own. Only Google is pretended.
      command: 'node server/tests/e2e-server.ts',
      url: 'http://localhost:4110/health/ready',
      env: { TEST_DATABASE_URL: 'postgresql://localhost:5432/component_library_e2e_test' },
      reuseExistingServer: false,
    },
  ],
});
