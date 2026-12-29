import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Library' });
const title = (page: Page) => page.getByRole('heading', { level: 1 });

for (const address of [
  'introduction',
  'installation',
  'mcp',
  'agent-kits',
  'inspirational',
  'saved',
]) {
  test(`${address} fits and passes axe on a phone and a wide screen`, async ({ page }) => {
    for (const [width, colorScheme] of [
      [360, 'light'],
      [1280, 'dark'],
    ] as const) {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${address}/`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test('the side navigation changes the page without loading it again', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/introduction/');
  await page.evaluate(() => Object.assign(window, { sameVisit: true }));
  await nav(page)
    .getByRole('link', { name: /^Word flip/ })
    .click();
  await expect(title(page)).toHaveText('Word flip');
  await expect(page).toHaveTitle(/^Word flip/);
  await nav(page).getByRole('link', { name: /^Dock/ }).click();
  await expect(title(page)).toHaveText('Dock');
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One place for good interfaces');
  expect(await page.evaluate(() => Reflect.get(window, 'sameVisit'))).toBe(true);
  expect(errors).toEqual([]);
});

test('a shared link opens without a hydration error, with the open name in view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/components/usage-meter/?show=blocks');
  await expect(title(page)).toHaveText('Usage meter');
  await expect(nav(page).getByRole('link', { name: /^Dock/ })).toHaveCount(0);
  await expect(nav(page).getByRole('link', { name: 'Usage meter' })).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(errors).toEqual([]);
});

test('an unknown component explains itself', async ({ page }) => {
  await page.goto('/components/');
  await page.evaluate(() => {
    window.history.pushState({}, '', '/components/nope');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(title(page)).toHaveText('There’s no component here');
});

test('saved components are still there after a reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/components/dock/');
  await page.getByRole('button', { name: 'Save Dock' }).click();
  const saved = nav(page).getByRole('link', { name: /^Saved/ });
  await expect(saved).toHaveText('Saved1');
  await page.reload();
  await saved.click();
  const list = page.getByRole('list', { name: 'Saved components' });
  await expect(list.getByRole('link')).toHaveText(['Dock']);
  await list.getByRole('button', { name: 'Save Dock' }).click();
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
});

test('the menu opens on hover, survives the way to a link, and closes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/pricing/');
  const trigger = page.getByRole('button', { name: 'Components', exact: true });
  await trigger.hover();
  const link = page.getByRole('banner').getByRole('link', { name: /^Inspirational/ });
  await expect(link).toBeVisible();
  const box = await link.boundingBox();
  if (!box) throw new Error('No link');
  await page.mouse.move(box.x + 60, box.y + 20, { steps: 25 });
  await expect(link).toBeVisible();
  await page.mouse.move(900, 700, { steps: 5 });
  await expect(link).toBeHidden();
  await trigger.hover();
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inspirational');
  await expect(link).toBeHidden();
});

test('the sidebar shows a picture of the name you point at', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/dock/');
  const picture = page.locator('[data-peek]');
  await nav(page)
    .getByRole('link', { name: /^Marquee/ })
    .hover();
  await expect(picture).toContainText('Marquee');
  await page.mouse.move(900, 500);
  await expect(picture).toHaveCount(0);
});

test('the page ends with the footer, however long the list in the sidebar is', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/dock/');
  await expect(page.getByRole('table')).toBeVisible();
  const footer = await page.getByRole('contentinfo').boundingBox();
  const end = (footer?.y ?? 0) + (footer?.height ?? 0);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(Math.abs(height - end)).toBeLessThan(2);
});
