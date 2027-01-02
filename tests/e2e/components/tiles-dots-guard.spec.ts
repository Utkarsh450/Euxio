import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['tile-gallery', 'dot-picture', 'guard-button'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`all three fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      await expect(stage(page).getByRole('button').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the tiles turn over to the next picture, also twice in a row', async ({ page }) => {
  await open(page, 'tile-gallery');
  const wall = stage(page).getByRole('button', { name: /Show the next picture/ });
  await expect(wall.locator('canvas')).toBeVisible();
  const said = stage(page).getByRole('status');
  await expect(said).toHaveText('Slow dunes');
  await wall.click();
  await wall.click();
  await expect(said).toHaveText('Moon over rocks');
});

test('the dots become the picture, and dots again', async ({ page }) => {
  await open(page, 'dot-picture');
  const picture = stage(page).getByRole('button', { name: /Show the real picture/ });
  await expect(picture.locator('canvas')).toBeVisible();
  await picture.click();
  await expect(picture).toHaveAttribute('aria-pressed', 'true');
  await picture.press('Enter');
  await expect(picture).toHaveAttribute('aria-pressed', 'false');
});

test('the guard wins against a short press, and loses against a long one', async ({ page }) => {
  await open(page, 'guard-button');
  const button = stage(page).getByRole('button', { name: /Delet/ });
  await button.hover();
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await page.waitForTimeout(1600);
  await expect(button).toHaveAccessibleName('Hold: Delete');
  await page.mouse.down();
  await expect(button).toHaveAccessibleName('Deleted', { timeout: 8000 });
  await page.mouse.up();
  await expect(button).toHaveAccessibleName('Hold: Delete', { timeout: 5000 });
});
