import { AxeBuilder } from '@axe-core/playwright';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const pages = ['voice-field', 'particle-countdown'] as const;
const stage = (page: Page) => page.locator('section[aria-label$=", live"]');

async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.locator('[data-settings]').locator('input').first()).toBeAttached();
}

/** Whether the drawing changes between two moments. */
async function moves(page: Page) {
  const canvas = stage(page).locator('canvas');
  const picture = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  const before = await picture();
  await page.waitForTimeout(1300);
  return before !== (await picture());
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`both fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of pages) {
      await page.goto(`/components/${slug}/`);
      if (slug === pages[0]) await page.getByRole('button', { name: 'Decline' }).click();
      await expect(page.locator('[data-settings]').locator('input').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include('section[aria-label$=", live"]');
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the voice becomes words, and rests once it is stopped', async ({ page }) => {
  await open(page, 'voice-field');
  await expect(stage(page).getByText('Remind')).toBeVisible();
  expect(await moves(page)).toBe(true);
  await stage(page).getByRole('button', { name: 'Stop listening' }).click();
  await expect(stage(page).getByRole('button', { name: 'Start listening' })).toBeVisible();
  await expect.poll(() => moves(page)).toBe(false);
});

test('the numbers are redrawn every second, without flying in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'particle-countdown');
  await expect(stage(page).getByRole('timer')).toContainText('12 days, 7 hours');
  expect(await moves(page)).toBe(true);
});
