import { AxeBuilder } from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { boxOf } from './record';
import { showTheme } from './show-theme';
import { expect, test } from './test';

/* The black hole, the burning picture, the swarm of grains and the plasma ball. */
const all = ['black-hole', 'burn-away', 'shape-swarm', 'plasma-ball'];
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await expect(live(page).locator('canvas').first()).toBeAttached();
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.mouse.move(2, 2);
}
/** The middle of the stage. */
async function picture(target: Locator) {
  const { x, y, width, height } = await boxOf(target);
  const clip = { x: x + width / 3, y: y + height / 5, width: width / 3, height: height * 0.6 };
  return (await target.page().screenshot({ clip })).toString('base64');
}

for (const slug of ['black-hole', 'burn-away']) {
  test(
    `${slug} changes the picture, also from the keyboard`,
    { tag: '@graphics' },
    async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await open(page, slug);
      const shown = live(page).getByRole('img');
      // Once the effect is ready, the normal picture is only there for screen readers.
      await expect(shown).toHaveClass(/opacity-0/);
      await expect(live(page).locator('[data-plain]')).toHaveCount(0);
      const first = await shown.getAttribute('alt');
      const before = await picture(live(page));

      const next = live(page).getByRole('button', { name: 'Next picture' });
      await next.click({ position: { x: 90, y: 90 } });
      await page.waitForTimeout(600);
      expect(await picture(live(page))).not.toBe(before);
      // Pressing again on the way does not skip one.
      await next.click();
      await expect(shown).not.toHaveAttribute('alt', first ?? '');
      const second = await shown.getAttribute('alt');
      await page.waitForTimeout(1900);
      await expect(shown).toHaveAttribute('alt', second ?? '');
      await next.press('Enter');
      await expect(shown).not.toHaveAttribute('alt', second ?? '');
      expect(errors).toEqual([]);
    },
  );

  test(`${slug} just changes for people who prefer less motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, slug);
    const shown = live(page).getByRole('img');
    const first = await shown.getAttribute('alt');
    await live(page).getByRole('button', { name: 'Next picture' }).click();
    await expect(shown).not.toHaveAttribute('alt', first ?? '', { timeout: 500 });
    await page.waitForTimeout(500);
    const still = await picture(live(page));
    await page.waitForTimeout(400);
    expect(await picture(live(page))).toBe(still);
  });
}

test(
  'the swarm builds another shape, and scatters when it is pressed',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page, 'shape-swarm');
    await expect(live(page).getByRole('img', { name: 'A planet of glowing grains' })).toBeVisible();
    const planet = await picture(live(page));
    await page.getByRole('combobox', { name: /Shape/ }).selectOption('heart');
    await expect(live(page).getByRole('img', { name: 'A heart of glowing grains' })).toBeVisible();
    await page.waitForTimeout(1500);
    const heart = await picture(live(page));
    expect(heart).not.toBe(planet);
    const { x, y, width, height } = await boxOf(live(page));
    await page.mouse.click(x + width / 2, y + height / 2);
    await page.waitForTimeout(250);
    expect(await picture(live(page))).not.toBe(heart);
  },
);

for (const slug of ['shape-swarm', 'plasma-ball']) {
  test(`${slug} stands still for people who prefer less motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, slug);
    await page.waitForTimeout(600);
    const still = await picture(live(page));
    await page.waitForTimeout(400);
    expect(await picture(live(page))).toBe(still);
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`all of them are accessible and fit a phone in ${theme} mode`, async ({ page }) => {
    await showTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 760 });
    for (const slug of all) {
      await page.goto(`/components/${slug}/`);
      await expect(live(page).locator('canvas').first()).toBeAttached();
      const { violations } = await new AxeBuilder({ page })
        .include('[aria-label$=", live"]')
        .analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBeLessThanOrEqual(375);
    }
  });
}
