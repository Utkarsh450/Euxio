import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { boxOf } from '../record';
import { showTheme } from '../show-theme';
import { expect, test } from '../test';

/* The flood button, the foil card, the sticker, the trail and the strip. */
const all = ['flood-button', 'foil-card', 'peel-sticker', 'picture-trail', 'picture-strip'];
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.mouse.move(2, 2);
}

test('the flood follows the pointer in and out, and comes with the keyboard', async ({ page }) => {
  await open(page, 'flood-button');
  const button = live(page).getByRole('button', { name: 'Get started' });
  const clip = async () =>
    button.locator('[data-flood]').evaluate((one) => getComputedStyle(one).clipPath.length);
  const { x, y } = await boxOf(button);
  const dry = await clip();
  await page.mouse.move(x + 20, y + 20);
  await expect.poll(clip).toBeGreaterThan(dry + 100);
  await page.mouse.move(x + 20, y + 200);
  await expect.poll(clip).toBe(dry);
  await button.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect.poll(clip).toBeGreaterThan(dry + 100);
});

test('the sticker is taken at its corner, sticks again, and comes off', async ({ page }) => {
  await open(page, 'peel-sticker');
  const grip = live(page).getByRole('button', { name: 'Peel off the sticker' });
  await grip.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await boxOf(grip);
  const [right, bottom] = [x + width - 4, y + height - 4];
  const code = live(page).getByRole('button', { name: 'Stick it back on' });
  await page.mouse.move(right, bottom);
  await page.mouse.down();
  await page.mouse.move(right - 80, bottom - 50, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  await expect(grip).toBeVisible();
  // What lies below is on the page already, but nobody can reach it.
  await expect(live(page).locator('[inert]')).toHaveCount(1);

  await page.mouse.down();
  await page.mouse.move(right, bottom);
  await page.mouse.up();
  await page.mouse.move(right, bottom);
  await page.mouse.down();
  await page.mouse.move(right - width * 0.95, bottom - height * 0.8, { steps: 15 });
  await page.mouse.up();
  await expect(live(page).locator('[inert]')).toHaveCount(0);
  await code.click();
  await expect(grip).toBeVisible();
});

test('a short pull does not take the sticker off, but a press does', async ({ page }) => {
  await open(page, 'peel-sticker');
  const grip = live(page).getByRole('button', { name: 'Peel off the sticker' });
  await grip.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await boxOf(grip);
  await page.mouse.move(x + width - 4, y + height - 4);
  await page.mouse.down();
  await page.mouse.move(x + width - 26, y + height - 20, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(1200);
  await expect(grip).toHaveCount(1);
  await grip.click();
  await expect(grip).toHaveCount(0);
});

for (const slug of ['foil-card', 'picture-trail']) {
  test(`${slug} rests while it is off the screen`, async ({ page }) => {
    await open(page, slug);
    const look = async () =>
      live(page).evaluate((stage) =>
        [...stage.querySelectorAll<HTMLElement>('[style*="rotate"], [data-trail]')]
          .map((one) => one.style.transform + one.style.zIndex)
          .join(),
      );
    const first = await look();
    await expect.poll(look).not.toBe(first);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // What was already moving comes to rest first.
    await page.waitForTimeout(1500);
    const away = await look();
    await page.waitForTimeout(600);
    expect(await look()).toBe(away);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(look).not.toBe(away);
  });
}

test('photos follow the pointer, and are gone soon after', async ({ page }) => {
  await open(page, 'picture-trail');
  const seen = async () =>
    live(page)
      .locator('[data-trail]')
      .evaluateAll(
        (all_) => all_.filter((one) => Number(getComputedStyle(one).opacity) > 0.5).length,
      );
  // It runs by itself first.
  await expect.poll(seen).toBeGreaterThan(1);
  const { x, y, width, height } = await boxOf(live(page));
  await page.mouse.move(x + width * 0.2, y + height / 2);
  await page.mouse.move(x + width * 0.8, y + height / 2, { steps: 20 });
  expect(await seen()).toBeGreaterThan(2);
  // Standing still on it, nothing new comes.
  await page.waitForTimeout(1300);
  expect(await seen()).toBe(0);
});

test('the strip opens the photo under the pointer without moving its frame', async ({ page }) => {
  await open(page, 'picture-strip');
  const [first, last] = [
    live(page).getByRole('button', { name: /Pink peak/ }),
    live(page).getByRole('button', { name: /Slow dunes/ }),
  ];
  const strip = live(page).getByRole('region', { name: 'Places' });
  const before = await boxOf(strip);
  const { x, y, width, height } = await boxOf(last);
  await page.mouse.move(x + width / 2, y + height / 2);
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await boxOf(last)).width).toBeGreaterThan(before.width * 0.5);
  expect((await boxOf(strip)).width).toBe(before.width);
  await expect(first).toHaveAttribute('aria-pressed', 'false');
});

for (const theme of ['light', 'dark'] as const) {
  test(`all five are accessible and fit a phone in ${theme} mode`, async ({ page }) => {
    await showTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 760 });
    for (const slug of all) {
      await page.goto(`/components/${slug}/`);
      await expect(live(page)).toBeVisible();
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page })
        .include('[aria-label$=", live"]')
        .analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBeLessThanOrEqual(375);
    }
  });
}
