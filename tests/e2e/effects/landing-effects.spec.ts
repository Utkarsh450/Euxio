import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { boxOf } from '../record';
import { showTheme } from '../show-theme';
import { expect, test } from '../test';

/* Magnetic, marker text, scroll words, split flap, scroll stack and lightbox. */
const all = ['magnetic', 'marker-text', 'scroll-words', 'split-flap', 'scroll-stack', 'lightbox'];
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.mouse.move(2, 2);
}

test('a button leans to the pointer before it is touched, and goes back', async ({ page }) => {
  await open(page, 'magnetic');
  const button = live(page).getByRole('button', { name: 'Let’s talk' });
  const rest = await boxOf(button);
  await page.mouse.move(rest.x + rest.width / 2, rest.y - 12, { steps: 4 });
  await expect.poll(async () => (await boxOf(button)).y).toBeLessThan(rest.y - 2);
  await page.mouse.move(rest.x + rest.width / 2, rest.y - 160);
  await expect.poll(async () => (await boxOf(button)).y).toBeCloseTo(rest.y, 0);
});

test('words light up one after the other with the scroll', async ({ page }) => {
  await open(page, 'scroll-words');
  const box = live(page).getByRole('region', { name: 'Scroll to read' });
  const lit = async () =>
    box
      .locator('p > span')
      .evaluateAll(
        (words) => words.filter((one) => Number(getComputedStyle(one).opacity) > 0.9).length,
      );
  const before = await lit();
  await box.evaluate((one) => one.scrollTo(0, 90));
  await expect.poll(lit).toBeGreaterThan(before);
  const total = await box.locator('p > span').count();
  expect(await lit()).toBeLessThan(total);
  await box.evaluate((one) => one.scrollTo(0, one.scrollHeight));
  await expect.poll(lit).toBe(total);
});

test('the board flips to the next text, also when it is hurried', async ({ page }) => {
  await open(page, 'split-flap');
  const next = live(page).getByRole('button', { name: 'Next board' });
  await next.click();
  await page.waitForTimeout(200);
  await next.click();
  const upper = async () =>
    live(page)
      .locator('p [aria-hidden]')
      .first()
      .evaluate((row) =>
        [...row.children].map((cell) => cell.firstElementChild?.textContent).join(''),
      );
  await expect.poll(upper, { timeout: 8000 }).toBe('FLAT WHITE 4 ');
  await expect(live(page).getByText('FLAT WHITE 4', { exact: true })).toBeAttached();
});

test('cards stop at the top and pile up', async ({ page }) => {
  await open(page, 'scroll-stack');
  const box = live(page).getByRole('region', { name: /Four steps/ });
  await box.evaluate((one) => one.scrollTo(0, 500));
  const top = (await boxOf(box)).y;
  const [plan, build] = [
    await boxOf(live(page).getByText('1 of 4')),
    await boxOf(live(page).getByText('2 of 4')),
  ];
  expect(plan.y - top).toBeLessThan(60);
  expect(build.y).toBeGreaterThan(plan.y);
  expect(build.y - plan.y).toBeLessThan(30);
});

test('a photo opens large, changes with the arrow keys, and goes back to its place', async ({
  page,
}) => {
  await open(page, 'lightbox');
  await live(page).getByRole('button', { name: 'Tulip field' }).press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Tulip field');
  const photo = dialog.getByRole('img', { name: 'Tulip field' });
  await expect.poll(async () => (await boxOf(photo)).height).toBeGreaterThan(400);
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAccessibleName('Pink peak');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toHaveAccessibleName('Tulip field');
  await page.waitForTimeout(500);
  expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(live(page).getByRole('button', { name: 'Tulip field' })).toBeFocused();
});

test('a photo is dragged away, and stays when it is let go early', async ({ page }) => {
  await open(page, 'lightbox');
  await live(page).getByRole('button', { name: 'Slow dunes' }).click();
  const dialog = page.getByRole('dialog');
  await page.waitForTimeout(700);
  const { width, height } = page.viewportSize() ?? { width: 1280, height: 720 };
  const pull = async (down: number) => {
    await page.mouse.move(width / 2, height / 2);
    await page.mouse.down();
    await page.mouse.move(width / 2, height / 2 + down, { steps: 12 });
    await page.waitForTimeout(150);
    await page.mouse.up();
  };
  await pull(40);
  await page.waitForTimeout(500);
  await expect(dialog).toBeVisible();
  await pull(200);
  await expect(dialog).toHaveCount(0);
});

test('the marker reaches the words on a small phone, and they stay readable', async ({ page }) => {
  await showTheme(page, 'dark');
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/components/marker-text/');
  const words = live(page).getByText('an afternoon', { exact: true });
  await words.scrollIntoViewIfNeeded();
  // Dark words on a dark page would be gone without the ink below them.
  await expect(words).toHaveCSS('color', 'rgb(26, 26, 26)');
  const ink = live(page).locator('svg path[d$="Z"]').first();
  await expect
    .poll(async () => ink.evaluate((one) => getComputedStyle(one).clipPath))
    .toMatch(/^inset\(0/);
  await expect
    .poll(async () => ink.evaluate((one) => getComputedStyle(one).clipPath))
    .not.toContain('100%');
});

test('a photo on its way back is not stopped by a new window size', async ({ page }) => {
  await open(page, 'lightbox');
  await live(page).getByRole('button', { name: 'Slow dunes' }).click();
  await page.waitForTimeout(600);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('letters keep their order on a page from right to left', async ({ page }) => {
  await open(page, 'split-flap');
  await live(page).evaluate((stage) => stage.setAttribute('dir', 'rtl'));
  const cells = live(page).locator('p [aria-hidden]').first().locator('> span');
  expect((await boxOf(cells.nth(0))).x).toBeLessThan((await boxOf(cells.nth(1))).x);
});

for (const theme of ['light', 'dark'] as const) {
  test(`all six are accessible and fit a phone in ${theme} mode`, async ({ page }) => {
    await showTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 760 });
    for (const slug of all) {
      await page.goto(`/components/${slug}/`);
      await expect(live(page)).toBeVisible();
      await page.waitForTimeout(400);
      // Words that wait for their turn are faint on purpose, and complete for screen readers.
      const check = new AxeBuilder({ page }).include('[aria-label$=", live"]');
      if (slug === 'scroll-words') check.disableRules('color-contrast');
      expect((await check.analyze()).violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBeLessThanOrEqual(375);
    }
  });
}
