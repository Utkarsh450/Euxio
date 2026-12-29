import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const stage = (page: Page) => page.getByRole('region', { name: /, live$/ });
const button = (page: Page, name: string | RegExp) => stage(page).getByRole('button', { name });

test('pin notes: a note lands on its part, and the prompt names it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components/pin-notes/');
  await button(page, 'Add pin').click();
  await button(page, 'Pin Title').click();
  await page.keyboard.type('Make it larger');
  await page.keyboard.press('Enter');
  const pin = await button(page, 'Note 2, Title').boundingBox();
  const title = await stage(page).locator('[data-pin="Title"]').boundingBox();
  if (!pin || !title) throw new Error('Nothing to measure');
  expect(Math.abs(pin.x - (title.x + title.width))).toBeLessThan(12);
  await button(page, 'Copy prompt').click();
  await expect(button(page, 'Copied')).toBeVisible();
  const prompt = await page.evaluate(async () => navigator.clipboard.readText());
  expect(prompt).toContain('## 2. Title\n- Text: “Dunes”');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await button(page, /Copied|Copy prompt/).click();
  await expect(button(page, 'Try again')).toBeVisible();
});

test('pin notes: on a phone the note stays inside and beside its part', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/components/pin-notes/');
  for (const name of ['Title', 'Price']) {
    await button(page, 'Add pin').click();
    await button(page, `Pin ${name}`).click();
    const note = stage(page).getByRole('dialog', { name: `Note for ${name}` });
    await expect(note).toHaveCSS('opacity', '1');
    const box = await note.boundingBox();
    const part = await stage(page).locator(`[data-pin="${name}"]`).boundingBox();
    if (!box || !part) throw new Error('Nothing to measure');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.y + box.height).toBeLessThanOrEqual(part.y + 1);
    await page.keyboard.press('Escape');
    await expect(note).toHaveCount(0);
  }
});

test('color loupe: the kept color is the one on the screen', async ({ page }) => {
  await page.goto('/components/color-loupe/');
  const picture = button(page, /^Pick a color from/);
  // Only the finished page can read the picture, so it no longer changes after this.
  await expect(picture).toHaveAttribute('aria-disabled', 'false');
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw new Error('No picture');
  // The top is sky and the hills in the middle are green.
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.5);
  const code = stage(page).getByRole('status');
  const [, red = '', green = '', blue = ''] =
    /^#(..)(..)(..)$/.exec((await code.textContent()) ?? '') ?? [];
  expect(Number.parseInt(green, 16)).toBeGreaterThan(Number.parseInt(red, 16));
  expect(Number.parseInt(green, 16)).toBeGreaterThan(Number.parseInt(blue, 16));
  await stage(page).getByRole('radio', { name: 'RGB' }).check({ force: true });
  await expect(code).toHaveText(/^rgb\(/);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await expect(stage(page).getByRole('alert')).toBeVisible();
});

test('color loupe: arrow keys and Enter are enough', async ({ page }) => {
  await page.goto('/components/color-loupe/');
  const picture = button(page, /^Pick a color from/);
  await expect(picture).toHaveAttribute('aria-disabled', 'false');
  await picture.focus();
  const before = await stage(page).getByRole('status').textContent();
  await page.keyboard.press('Shift+ArrowUp');
  await expect(stage(page).locator('canvas')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(stage(page).getByRole('status')).not.toHaveText(before ?? '');
});

test('type lens: it says what the page really uses, and follows the settings', async ({ page }) => {
  await page.goto('/components/type-lens/');
  await expect(stage(page).getByText('28 px')).toBeVisible();
  await page.getByRole('slider', { name: 'Headline size' }).fill('36');
  await expect(stage(page).getByText('36 px')).toBeVisible();
  await button(page, 'Read the type of Text').hover();
  await expect(stage(page).getByText('14 px')).toBeVisible();
  await expect(stage(page).getByText('Great')).toBeVisible();
  await page.getByRole('radio', { name: 'Pale' }).check({ force: true });
  await expect(stage(page).getByText('Too low')).toBeVisible();
});

for (const slug of ['pin-notes', 'color-loupe', 'type-lens']) {
  test(`${slug} is accessible in both themes and fits a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/components/${slug}/`);
      await expect(stage(page).locator('section').first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide).toBeLessThanOrEqual(360);
    }
  });
}
