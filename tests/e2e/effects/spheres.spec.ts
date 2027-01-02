import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['particle-sphere', 'glyph-sphere'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  const canvas = stage(page).locator('canvas').first();
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Nothing is drawn');
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    width: box.width,
    height: box.height,
  };
}

/** How bright a small square of the page is, from 0 to 1. */
async function light(page: Page, x: number, y: number, size: number) {
  const shot = await page.screenshot({
    clip: { x: x - size / 2, y: y - size / 2, width: size, height: size },
  });
  return page.evaluate(
    async (data) => {
      const picture = await createImageBitmap(await (await fetch(data)).blob());
      const pen = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
      pen?.drawImage(picture, 0, 0);
      const all = pen?.getImageData(0, 0, picture.width, picture.height).data ?? [];
      let sum = 0;
      for (let i = 0; i < all.length; i += 4)
        sum += (all[i] ?? 0) + (all[i + 1] ?? 0) + (all[i + 2] ?? 0);
      return sum / (all.length / 4) / 765;
    },
    `data:image/png;base64,${shot.toString('base64')}`,
  );
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`both fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      await expect(stage(page).locator('canvas').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the grains make way for the pointer, and can be squeezed', async ({ page }) => {
  const { x, y, height } = await open(page, 'particle-sphere');
  await page.waitForTimeout(1500);
  const side = height * 0.2;
  const empty = await light(page, x - height * 0.5, y - height * 0.42, 40);
  const full = await light(page, x - side, y, 40);
  expect(Math.abs(full - empty)).toBeGreaterThan(0.03);
  // Held, all of them are in the middle, and nothing is left at the side.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await expect
    .poll(async () => Math.abs((await light(page, x - side, y, 40)) - empty), { timeout: 8000 })
    .toBeLessThan(0.02);
  await page.mouse.up();
  await page.mouse.move(5, 5);
  await expect
    .poll(async () => Math.abs((await light(page, x - side, y, 40)) - empty), { timeout: 8000 })
    .toBeGreaterThan(0.03);
});

test('a press spells a word, and a drag only turns the ball', async ({ page }) => {
  const { x, y, height } = await open(page, 'glyph-sphere');
  const said = stage(page).getByRole('status');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y + 20, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  await expect(said).toHaveText('');
  const ball = stage(page).getByRole('button', { name: /^A ball of letters/ });
  await ball.press('Enter');
  await expect(said).toHaveText('hello');
  // Where the top of the ball was, there is nothing now.
  await page.waitForTimeout(1600);
  const top = await light(page, x, y - height * 0.3, 40);
  const corner = await light(page, x - height * 0.5, y - height * 0.42, 40);
  expect(Math.abs(top - corner)).toBeLessThan(0.02);
  await expect(said).toHaveText('', { timeout: 6000 });
  await ball.press('Enter');
  await expect(said).toHaveText('ship it');
});
