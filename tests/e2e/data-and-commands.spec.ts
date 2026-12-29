import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const stage = (page: Page) => page.locator('section[aria-label$=", live"]');

async function open(page: Page, slug: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

/** Where something is in each frame, for about `time` milliseconds. */
const track = (page: Page, selector: string, time: number) =>
  page.evaluate(
    async ([query, limit]) => {
      const places: { x: number; y: number }[] = [];
      const end = performance.now() + limit;
      while (performance.now() < end) {
        const box = document.querySelector(query)?.getBoundingClientRect();
        if (box) places.push({ x: box.x, y: box.y });
        await new Promise(requestAnimationFrame);
      }
      return places;
    },
    [selector, time] as const,
  );

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the new demos pass axe while in use, in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const check = async () =>
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await open(page, 'tag-picker');
    await stage(page).getByRole('combobox', { name: 'Tags' }).click();
    await check();
    await page.goto('/components/data-table/');
    await stage(page).getByRole('checkbox', { name: 'Select Ravi Sen' }).check();
    await check();
    await page.goto('/components/command-menu/');
    await expect(stage(page).getByRole('combobox')).toBeVisible();
    await check();
    await page.goto('/components/area-chart/');
    await stage(page).getByRole('slider').hover();
    await check();
    await page.goto('/components/cover-flow/');
    await expect(stage(page).getByRole('group')).toBeVisible();
    await check();
    await page.goto('/components/agent-trace/');
    await expect(stage(page).getByText('24 tests passed').first()).toBeVisible({ timeout: 9000 });
    await check();
  });
}

test('covers follow a drag, and letting go chooses no cover by accident', async ({ page }) => {
  await open(page, 'cover-flow');
  const group = stage(page).getByRole('group');
  await expect(group).toHaveAccessibleName('First Light, 3 of 5');
  await group.scrollIntoViewIfNeeded();
  const box = await group.boundingBox();
  if (!box) throw new Error('No covers');
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  // A little more than the way from one cover to the next, whatever their size.
  const cover = await group
    .getByRole('button')
    .first()
    .evaluate((it) => (it instanceof HTMLElement ? it.offsetWidth : 0));
  await page.mouse.move(x - cover * 0.75, y, { steps: 12 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(group).toHaveAccessibleName('Slow Waves, 4 of 5');
  await stage(page).getByRole('button', { name: 'Show Night Garden' }).click();
  await expect(group).toHaveAccessibleName('Night Garden, 1 of 5');
});

test('covers turn around halfway without a jump', { tag: '@graphics' }, async ({ page }) => {
  await open(page, 'cover-flow');
  const group = stage(page).getByRole('group');
  await group.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(120);
  const tracking = track(page, 'button[aria-label="First Light"]', 700);
  await page.keyboard.press('ArrowLeft');
  const places = await tracking;
  const steps = places.slice(1).map(({ x }, index) => Math.abs(x - (places[index]?.x ?? x)));
  expect(places.length).toBeGreaterThan(15);
  expect(Math.max(...steps)).toBeLessThan(45);
  await expect(group).toHaveAccessibleName('First Light, 3 of 5');
});

test('the chart reads out the day under the pointer and changes its period', async ({ page }) => {
  await open(page, 'area-chart');
  const chart = stage(page).getByRole('figure', { name: 'Visitors' });
  const slider = chart.getByRole('slider');
  await slider.hover({ position: { x: 2, y: 40 } });
  await expect(chart).toContainText('Visitors · Nov 27');
  await slider.hover({ position: { x: 300, y: 40 } });
  await expect(chart).not.toContainText('Nov 27 ·');
  await expect(slider).toHaveAttribute('aria-valuetext', /^Dec \d+: Mobile \d+, Desktop \d+$/);
  await chart.getByRole('button', { name: '3M' }).click();
  await expect(chart).toContainText('Sep 28');
});

test('rows can be sorted again before they have arrived', async ({ page }) => {
  await open(page, 'data-table');
  const table = stage(page).getByRole('table', { name: 'Payments' });
  const sort = table.getByRole('button', { name: 'Amount' });
  for (let press = 0; press < 5; press += 1) await sort.click();
  // Five presses: up, down, back, up, down.
  await expect(table.getByRole('row').nth(1)).toContainText('Omar Haddad');
  await page.waitForTimeout(700);
  const tops = await table
    .getByRole('row')
    .evaluateAll((rows) => rows.map((row) => Math.round(row.getBoundingClientRect().top)));
  expect(tops).toEqual(tops.toSorted((a, b) => a - b));
  await table.getByRole('checkbox', { name: 'Select Omar Haddad' }).check();
  await stage(page).getByRole('button', { name: 'Archive' }).click();
  await expect(table.getByText('Omar Haddad')).toHaveCount(0);
});

test('commands run from the keyboard, also in the dialog', async ({ page }) => {
  await open(page, 'command-menu');
  await stage(page).getByRole('combobox').fill('dep');
  await page.keyboard.press('Enter');
  await expect(stage(page).getByText('Ran “Deploy to production”')).toBeVisible();
  const opener = page.getByRole('button', { name: 'Open it' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Commands' });
  await expect(dialog.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('a new tag gets a color and stays in the list', async ({ page }) => {
  await open(page, 'tag-picker');
  const field = stage(page).getByRole('combobox', { name: 'Tags' });
  await field.fill('Winter');
  await page.keyboard.press('Enter');
  await expect(stage(page).getByRole('button', { name: 'Remove Winter' })).toBeVisible();
  await field.fill('win');
  await expect(page.getByRole('option', { name: 'Winter', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});
