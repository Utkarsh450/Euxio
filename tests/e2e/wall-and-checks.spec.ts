import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from './test';
import { biggestStep, boxOf, record } from './record';
import { showTheme } from './show-theme';

/* The bent wall, and the cards that check a passport, protect an account and pause a plan. */
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('the wall follows the hand, glides on, and a drag opens nothing', async ({ page }) => {
  await open(page, 'bent-wall');
  const tile = live(page).locator('[data-tile]').nth(6);
  const box = await boxOf(tile);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const samples = await record(tile, 'left', async () => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y - 20, { steps: 10 });
    await page.mouse.up();
  });
  expect((await boxOf(tile)).x).toBeLessThan(box.x - 40);
  expect(biggestStep(samples)).toBeLessThan(40);
  await expect(live(page).getByRole('button', { name: /^Close/ })).toHaveCount(0);
});

test('a tile of the wall opens in the middle, can be used, and goes back', async ({ page }) => {
  await open(page, 'bent-wall');
  await live(page).getByRole('button', { name: 'Open Counter' }).focus();
  await page.keyboard.press('Enter');
  const tile = live(page).locator('[data-tile][data-open]');
  const stage = await boxOf(live(page));
  await expect
    .poll(async () => {
      const box = await tile.boundingBox();
      return Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - stage.x - stage.width / 2);
    })
    .toBeLessThan(3);
  await tile.getByRole('button', { name: /Add one/ }).click();
  await expect(tile.getByRole('button', { name: '4 Add one' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(live(page).getByRole('button', { name: 'Open Counter' })).toBeFocused();
});

test('the passport is read step by step with the keyboard alone', async ({ page }) => {
  await open(page, 'passport-check');
  const card = live(page).locator('section');
  const before = await boxOf(card);
  await live(page).getByRole('button', { name: 'Start: Passport' }).focus();
  for (const next of ['Start: Your face', 'Start: Proof of address', 'Open your account']) {
    await page.keyboard.press('Enter');
    await expect(live(page).getByRole('button', { name: next })).toBeFocused({ timeout: 15_000 });
  }
  await expect(live(page).getByText('3 of 3 verified')).toBeVisible();
  expect((await boxOf(card)).height).toBeCloseTo(before.height, 0);
});

test('the plan card changes its height without a jump', async ({ page }) => {
  await open(page, 'pause-plan');
  const samples = await record(live(page).locator('section'), 'height', async () => {
    for (const name of ['Pause membership', 'Keep plan', 'Pause membership']) {
      await live(page).getByRole('button', { name }).press('Enter');
      await page.waitForTimeout(120);
    }
  });
  expect(biggestStep(samples)).toBeLessThan(45);
  await live(page).getByRole('radio', { name: '3 months' }).press('Space');
  await expect(live(page).getByText('Apr 14')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the new cards are readable in ${colorScheme} mode and fit a phone`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, 'bent-wall');
    for (const slug of ['bent-wall', 'passport-check', 'security-check', 'pause-plan']) {
      await page.goto(`/components/${slug}/`);
      const start = live(page).getByRole('button', { name: /^(Start|Sign out|Pause)/ });
      if ((await start.count()) > 0) await start.first().click();
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBe(375);
    }
  });
}
