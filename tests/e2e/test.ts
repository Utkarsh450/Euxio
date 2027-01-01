import { test as base, type Page } from '@playwright/test';

export * from '@playwright/test';

/** `SLOW=6 pnpm test:e2e` makes the browser six times slower, about like a machine of GitHub. */
const slow = Number(process.env['SLOW'] ?? 1);

async function slowDown(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: slow });
}

/** Draws only a few times a second, like a machine without a graphics card that has much to do. */
export const slowFrames = (page: Page, perSecond: number) =>
  page.addInitScript((wait) => {
    window.requestAnimationFrame = (draw) => window.setTimeout(() => draw(performance.now()), wait);
    window.cancelAnimationFrame = (id) => window.clearTimeout(id);
  }, 1000 / perSecond);
/** `FRAMES=4 pnpm test:e2e` does this to every test. */
const frames = Number(process.env['FRAMES'] ?? 0);

/**
 * A component is on its page before its code has arrived, and a press before that does nothing. Its
 * settings appear once it can be used, so every test waits for them.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    if (slow > 1) await slowDown(page);
    if (frames > 0) await slowFrames(page, frames);
    const goto = page.goto.bind(page);
    page.goto = async (address, options) => {
      const answer = await goto(address, options);
      const settings = page.locator('[data-settings]');
      if (new URL(page.url()).pathname.startsWith('/components/') && (await settings.count()) > 0) {
        await settings.locator('input, select, button, p').first().waitFor({ state: 'attached' });
      }
      return answer;
    };
    await provide(page);
  },
});
