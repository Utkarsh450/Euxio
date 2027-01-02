import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['burn-note', 'cube-gallery', 'photo-planet', 'pixel-year'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}
async function pictureOf(page: Page) {
  const canvas = stage(page).locator('canvas').first();
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Nothing is drawn');
  return { ...box, midX: box.x + box.width / 2, midY: box.y + box.height / 2 };
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`all four fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      const first = slug === 'pixel-year' ? 'slider' : 'button';
      await expect(stage(page).getByRole(first).first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the note burns, waits for a hand, and is saved', async ({ page }) => {
  await open(page, 'burn-note');
  const undo = stage(page).getByRole('button', { name: 'Undo' });
  const left = stage(page)
    .getByText(/^\d s$/)
    .first();
  await expect(left).toHaveText('7 s', { timeout: 6000 });
  await undo.hover();
  await page.waitForTimeout(1500);
  await expect(left).toHaveText(/^[67] s$/);
  await undo.click();
  await expect(stage(page).getByRole('button', { name: 'Saved' })).toBeVisible();
  await expect(stage(page).getByRole('button', { name: 'Delete again' })).toBeVisible();
});

test('the cubes roll on, also when they are pressed in the middle of it', async ({ page }) => {
  await open(page, 'cube-gallery');
  const { midX, midY, width } = await pictureOf(page);
  const said = stage(page).getByRole('status');
  await expect(said).toHaveText('Tulip field');
  await page.mouse.click(midX - width * 0.2, midY);
  await page.waitForTimeout(150);
  await page.mouse.click(midX + width * 0.2, midY);
  await expect(said).toHaveText('Pink peak');
  await stage(page).getByRole('button', { name: 'Previous picture' }).click();
  await expect(said).toHaveText('Slow dunes');
});

test('a picture comes off the planet and goes back, and a drag only spins it', async ({ page }) => {
  await open(page, 'photo-planet');
  const { midX, midY } = await pictureOf(page);
  const back = stage(page).getByRole('button', { name: 'Put it back' });
  await page.mouse.move(midX, midY);
  await page.mouse.down();
  await page.mouse.move(midX + 120, midY + 10, { steps: 10 });
  await page.mouse.up();
  await expect(back).toHaveCount(0);
  await stage(page).getByRole('button', { name: 'Next picture' }).click();
  await expect(stage(page).getByRole('status')).toHaveText('Soft star');
  await page.waitForTimeout(1300);
  // In front of everything lies the picture now. A press on it puts it back.
  await page.mouse.click(midX, midY);
  await expect(back).toHaveCount(0);
});

test('the year is pulled by hand and moved with the keys', async ({ page }) => {
  await open(page, 'pixel-year');
  const { x, y, width, height } = await pictureOf(page);
  const slider = stage(page).getByRole('slider');
  const row = y + height * 0.92;
  await page.mouse.move(x + width * 0.34, row);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.93, row, { steps: 20 });
  await expect(slider).toHaveAttribute('aria-valuetext', /^December/);
  await page.mouse.up();
  await slider.press('ArrowLeft');
  await expect(slider).toHaveAttribute('aria-valuetext', /^November/);
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', /^January/);
});
