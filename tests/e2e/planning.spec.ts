import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { showTheme } from './show-theme';
import { LIVE, openCard } from './open-card';
import { biggestStep, boxOf, record } from './record';

/** The five components for planning work: real pointer, real layout, every frame. */
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

const cardIn = (card: Locator, column: string, text: string) =>
  card.getByRole('region', { name: column }).getByText(text, { exact: true });

test('a task follows the pointer exactly and lands without a jump', async ({ page }) => {
  const card = await openCard(page, 'task-board');
  const task = await boxOf(cardIn(card, 'To do', 'Launch email'));
  const target = await boxOf(cardIn(card, 'Done', 'Set prices'));
  await page.mouse.move(task.x + 10, task.y + 8);
  await page.mouse.down();
  await page.mouse.move(task.x + 30, task.y + 30, { steps: 4 });
  const copy = card.locator('.pointer-events-none.z-30');
  await expect(copy).toBeVisible();
  const before = await copy.evaluate((element) => new DOMMatrix(element.style.transform).e);
  await page.mouse.move(task.x + 70, task.y + 30);
  await expect
    .poll(() => copy.evaluate((element) => new DOMMatrix(element.style.transform).e))
    .toBeCloseTo(before + 40, 0);

  await page.mouse.move(target.x + 10, target.y + 60, { steps: 6 });
  const samples = await record(copy, 'left', () => page.mouse.up());
  expect(biggestStep(samples)).toBeLessThan(30);
  await expect(copy).toHaveCount(0);
  await expect(cardIn(card, 'Done', 'Launch email')).toBeVisible();
  await expect(card.getByText(/Launch email moved to Done/)).toBeAttached();
});

test('Escape in the middle of a drag puts the task back', async ({ page }) => {
  const card = await openCard(page, 'task-board');
  const task = await boxOf(cardIn(card, 'To do', 'Launch email'));
  const target = await boxOf(cardIn(card, 'Done', 'Set prices'));
  await page.mouse.move(task.x + 10, task.y + 8);
  await page.mouse.down();
  await page.mouse.move(target.x + 10, target.y + 60, { steps: 6 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(cardIn(card, 'To do', 'Launch email')).toHaveCount(1);
  await expect(card.getByRole('region', { name: 'Done' }).getByRole('button')).toHaveCount(1);
});

test('other tasks make room without flickering under a still pointer', async ({ page }) => {
  const card = await openCard(page, 'task-board');
  const task = await boxOf(cardIn(card, 'To do', 'Launch email'));
  await page.mouse.move(task.x + 10, task.y + 8);
  await page.mouse.down();
  await page.mouse.move(task.x + 10, task.y + 76, { steps: 8 });
  await page.waitForTimeout(500);
  const neighbour = cardIn(card, 'To do', 'Update icons');
  const samples = await record(neighbour, 'left', async () => {}, 300);
  const tops = await Promise.all([0, 1].map(async () => (await neighbour.boundingBox())?.y));
  expect(biggestStep(samples)).toBe(0);
  expect(tops[0]).toBe(tops[1]);
  await page.mouse.up();
});

test('the calendar keeps its height, slides, and stays on screen', async ({ page }) => {
  const card = await openCard(page, 'date-picker');
  await card.getByRole('button', { name: /^Due date/ }).click();
  const popup = card.getByRole('dialog');
  await expect(popup).toBeVisible();
  await page.waitForTimeout(500);
  const heights = await record(popup, 'height', async () => {
    for (let month = 0; month < 4; month += 1) {
      await popup.getByRole('button', { name: 'Next month' }).click();
    }
  });
  expect(biggestStep(heights)).toBeLessThan(0.5);
  await expect(popup.getByRole('grid')).toHaveCount(1);
  const box = await boxOf(popup);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  // Nothing may lie on top of the last week.
  const last = popup.getByRole('gridcell').last().getByRole('button');
  await last.click();
  await expect(popup).toHaveCount(0);
});

test('the tour glides from one feature to the next, also when interrupted', async ({ page }) => {
  const card = await openCard(page, 'feature-tour');
  await card.getByRole('button', { name: 'Show me around' }).click();
  const popup = card.getByRole('dialog');
  await page.waitForTimeout(400);
  const samples = await record(popup, 'left', async () => {
    await popup.getByRole('button', { name: 'Next' }).click();
    await popup.getByRole('button', { name: 'Next' }).click();
    await popup.getByRole('button', { name: 'Back' }).click();
  });
  // On a large page the way is longer, so it moves faster. A jump would be all of the way at once.
  const places = samples.map(([, left]) => left);
  const way = Math.max(...places) - Math.min(...places);
  expect(way).toBeGreaterThan(100);
  expect(biggestStep(samples)).toBeLessThan(way / 4);
  await expect(popup).toHaveAccessibleName('Share a draft');
  await page.keyboard.press('Escape');
  await expect(popup).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Show me around' })).toBeFocused();
});

test('tree rows open and close smoothly, even halfway', async ({ page }) => {
  const card = await openCard(page, 'tree-table');
  const row = card.getByRole('row', { name: /Logos/ });
  const body = card.getByRole('rowgroup');
  const samples = await record(body, 'height', async () => {
    await row.click();
    await page.waitForTimeout(90);
    await row.click();
  });
  expect(biggestStep(samples)).toBeLessThan(30);
  await expect(card.getByText('mark.png')).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`all five are accessible while open in ${colorScheme}, on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await showTheme(page, colorScheme);
    const check = async (slug: string, open?: (card: Locator) => Promise<void>) => {
      const card = await openCard(page, slug);
      if (open) await open(card);
      await page.waitForTimeout(500);
      const { violations } = await new AxeBuilder({ page }).include(LIVE).analyze();
      expect(violations.map(({ id, nodes }) => [slug, id, nodes[0]?.html])).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
      await page.keyboard.press('Escape');
    };
    await check('progress-tracker');
    await check('date-picker', (card) => card.getByRole('button', { name: /^Due date/ }).click());
    await check('task-board', (card) =>
      card.getByRole('button', { name: 'Move Update icons' }).click(),
    );
    await check('tree-table', (card) => card.getByRole('row', { name: /Archive/ }).click());
    await check('feature-tour', (card) =>
      card.getByRole('button', { name: 'Show me around' }).click(),
    );
  });
}
