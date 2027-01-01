import { AxeBuilder } from '@axe-core/playwright';
import { counts } from '../counts';
import { showTheme } from '../show-theme';
import { expect, test } from '../test';

for (const [width, theme] of [
  [320, 'dark'],
  [1440, 'light'],
] as const) {
  test(`the overview fits and is accessible at ${width}px in ${theme}`, async ({ page }) => {
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/components/');
    await page.getByRole('button', { name: 'Decline' }).click();
    await expect(page.locator('article section li a')).toHaveCount(counts.all);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect((await new AxeBuilder({ page }).include('article').analyze()).violations).toEqual([]);
  });
}

test('a category opens from the list at the top, from the side, and from a shared link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/');
  const landing = page.locator('#landing h2');
  await page
    .getByRole('navigation', { name: 'Categories' })
    .getByRole('link', { name: /^Landing pages/ })
    .click();
  await expect(landing).toBeInViewport();
  const side = page.getByRole('navigation', { name: 'Library' });
  await side.getByRole('link', { name: 'AI agents', exact: true }).click();
  await expect(page.locator('#agents h2')).toBeInViewport();
  await page.goto('/components/dock/');
  await side.getByRole('link', { name: 'Widgets', exact: true }).last().click();
  await expect(page.locator('#widgets h2')).toBeInViewport();
  await page.goto('/pricing/');
  await page.goto('/components/#landing');
  await expect(landing).toBeInViewport();
});

test('a part of the library shows only its own, and leads to a component in it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/components/?show=blocks');
  const cards = page.locator('article section li a');
  await expect(cards).toHaveCount(counts.blocks);
  await page
    .locator('article')
    .getByRole('link', { name: /^Huddle/ })
    .click();
  await expect(page).toHaveURL(/\/components\/huddle\?show=blocks$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Huddle');
  await page.goBack();
  await expect(cards).toHaveCount(counts.blocks);
  expect(errors).toEqual([]);
});
