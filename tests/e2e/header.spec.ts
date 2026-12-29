import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { showTheme } from './show-theme';

test('X is in header and footer', async ({ page }) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  const [x, github] = await Promise.all(
    [
      header.getByRole('button', { name: 'X', exact: true }),
      header.getByRole('link', { name: /^GitHub/ }),
    ].map(async (place) => place.boundingBox()),
  );
  expect(x && github && x.x < github.x).toBe(true);
  await expect(header.getByRole('button', { name: 'Sounds' })).toHaveCount(0);
  await expect(
    page.getByRole('contentinfo').getByRole('button', { name: 'X', exact: true }),
  ).toBeVisible();
  // These are gone. The server still has them.
  for (const path of ['/request', '/review', '/inspirational']) {
    await expect(page.locator(`a[href^="${path}"]`)).toHaveCount(0);
  }
});

test('the sale strip is not beside the offers of the library', async ({ page }) => {
  await page.goto('/components/dock/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Sale' })).toHaveCount(0);
});

for (const [month, season] of [
  ['01', 'winter'],
  ['04', 'spring'],
  ['07', 'summer'],
  ['10', 'autumn'],
] as const) {
  test(`strip and light follow the ${season}, and stay readable`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2027-${month}-10T12:00:00`));
    for (const colorScheme of ['light', 'dark'] as const) {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-season', season);
      const strip = page.getByRole('complementary', { name: 'Sale' });
      await expect(strip).toContainText(new RegExp(`Our .*${season}`));
      await expect(strip.getByText(season, { exact: true })).toBeVisible();
      const found = await new AxeBuilder({ page }).include('header').include('h1').analyze();
      expect(found.violations).toEqual([]);
    }
  });
}

test('the sale strip stays closed, and never flashes', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('complementary', { name: 'Sale' });
  await expect(strip).toBeVisible();
  await strip.getByRole('button', { name: 'Close sale message' }).click();
  await expect(strip).toBeHidden();
  // Without React: hidden by the small script in the head alone.
  await page.route('**/*.js', async (route) => route.abort());
  await page.reload();
  await expect(strip).toBeHidden();
  await expect(page.getByRole('banner')).toBeVisible();
});
