import { expect, test } from '@playwright/test';
import { showTheme } from './show-theme';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`a first visit is dark on a ${colorScheme} device, before any script runs`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(10, 10, 10)');
    await context.close();
  });
}

for (const [before, chosen] of [
  ['light', 'dark'],
  ['dark', 'light'],
] as const) {
  test(`every element turns from ${before} to ${chosen} together`, async ({ page }) => {
    await showTheme(page, before);
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Dark theme' });
    await expect(toggle).toHaveAttribute('aria-pressed', String(before === 'dark'));
    await toggle.click();
    await page.mouse.move(640, 5);
    const late = await page.evaluate(async () => {
      const root = document.documentElement;
      const button = document.querySelector<HTMLElement>('button[aria-label="Dark theme"]');
      const parts = [...document.querySelectorAll('header *, main section > *, footer *')];
      const read = () =>
        parts.map((part) => {
          const { color, backgroundColor, borderTopColor } = getComputedStyle(part);
          return `${color} ${backgroundColor} ${borderTopColor}`;
        });
      await new Promise((done) => setTimeout(done, 600));
      const settled = read();
      button?.click();
      await new Promise((done) => setTimeout(done, 600));
      button?.click();
      // Zustand tells the page at once, so the very next read must already be final.
      const atOnce = read();
      return {
        late: parts.filter((_, index) => atOnce[index] !== settled[index]).length,
        theme: root.dataset.theme,
      };
    });
    expect(late).toEqual({ late: 0, theme: chosen });
  });
}

test('an open tab follows the theme chosen in another one', async ({ context }) => {
  const [first, second] = [await context.newPage(), await context.newPage()];
  await first.goto('/pricing/');
  await second.goto('/pricing/');
  await expect(second.getByRole('button', { name: 'Dark theme' })).toBeVisible();
  await first.getByRole('button', { name: 'Dark theme' }).click();
  await expect(second.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(second.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

const pageLayer = (backgroundColor: string) => ({
  backgroundColor,
  position: 'fixed',
  fills: true,
});

for (const path of ['/', '/components/agent-fleet/']) {
  test(`the page color has a layer of its own that follows the theme on ${path}`, async ({
    page,
  }) => {
    await showTheme(page, 'light');
    await page.goto(path);
    const toggle = page.getByRole('button', { name: 'Dark theme' });
    const layer = () =>
      page.evaluate(() => {
        const { backgroundColor, position, height } = getComputedStyle(document.body, '::before');
        return { backgroundColor, position, fills: Number.parseFloat(height) >= innerHeight };
      });
    await expect.poll(layer).toEqual(pageLayer('rgb(255, 255, 255)'));
    await toggle.click();
    await expect.poll(layer).toEqual(pageLayer('rgb(10, 10, 10)'));
    await toggle.click();
    await expect.poll(layer).toEqual(pageLayer('rgb(255, 255, 255)'));
  });
}

/** How bright the drawn pixels are, from 0 to 255. Nothing drawn yet gives -1. */
function brightnessOf(element: HTMLCanvasElement) {
  const pen = element.getContext('2d');
  if (!pen || element.width === 0) return -1;
  const pixels = pen.getImageData(0, 0, element.width, element.height).data;
  let sum = 0;
  let count = 0;
  for (let at = 0; at < pixels.length; at += 4) {
    if ((pixels[at + 3] ?? 0) < 128) continue;
    sum += ((pixels[at] ?? 0) + (pixels[at + 1] ?? 0) + (pixels[at + 2] ?? 0)) / 3;
    count += 1;
  }
  return count > 0 ? sum / count : -1;
}

// The sand and the water both get darker at night.
for (const slug of ['zen-garden', 'koi-pond']) {
  test(`the drawing of ${slug} follows the theme without a reload`, async ({ page }) => {
    await showTheme(page, 'light');
    await page.goto(`/components/${slug}/`);
    const canvas = page.locator('main canvas[class*="transition-[color]"]').first();
    await expect(canvas).toBeVisible();
    await expect.poll(() => canvas.evaluate(brightnessOf)).toBeGreaterThan(-1);
    const light = await canvas.evaluate(brightnessOf);
    const change = async () => Math.abs((await canvas.evaluate(brightnessOf)) - light);
    const toggle = page.getByRole('button', { name: 'Dark theme' });
    await toggle.click();
    await expect.poll(change).toBeGreaterThan(14);
    await toggle.click();
    await expect.poll(change).toBeLessThan(7);
  });
}
