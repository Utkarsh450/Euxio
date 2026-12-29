import { expect, test } from '@playwright/test';
import { openCard } from './open-card';
import { biggestStep, boxOf, record } from './record';

test('decoding text never changes the width of its line', async ({ page }) => {
  const card = await openCard(page, 'decoding-text');
  await card.getByRole('button', { name: 'Next line' }).click();
  await page.waitForTimeout(1500);
  const line = card.locator('p > span').first();
  const widths = await record(
    line,
    'width',
    async () => {
      await card.getByRole('button', { name: 'Next line' }).click();
    },
    1400,
  );
  // One change, from the old text to the new one. Every random letter keeps its place.
  expect(new Set(widths.map(([, width]) => Math.round(width))).size).toBeLessThanOrEqual(2);
  // A wrong letter lies on top of the real one, so the text is only exact once all are right.
  await expect(card.locator('p span[aria-hidden]')).toHaveText(/^Access granted$/);
});

test('word flip glides to the width of each word', async ({ page }) => {
  const card = await openCard(page, 'word-flip');
  const box = card.locator('p > span');
  // Two changes: the first two words are almost equally wide, the third one is not.
  const widths = await record(box, 'width', () => page.waitForTimeout(5000));
  expect(new Set(widths.map(([, width]) => Math.round(width))).size).toBeGreaterThan(4);
  expect(biggestStep(widths)).toBeLessThan(24);
});

test('the marquee moves evenly, waits under the pointer and never jumps', async ({ page }) => {
  const card = await openCard(page, 'marquee');
  await page.mouse.move(2, 2);
  const row = card.getByRole('group', { name: 'Artwork' }).locator('> div');
  const moving = await record(row, 'left', () => page.waitForTimeout(500));
  expect(biggestStep(moving)).toBeLessThan(3);
  expect(moving.at(-1)?.[1]).toBeLessThan(moving[0]?.[1] ?? 0);
  // `hover()` waits until an element stands still, and this one never does.
  const frame = await boxOf(card.getByRole('group', { name: 'Artwork' }));
  await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 2);
  await page.waitForTimeout(700);
  const waiting = await record(row, 'left', () => page.waitForTimeout(100), 200);
  expect(biggestStep(waiting)).toBeLessThan(0.2);
});

test('dock icons grow under the pointer without trembling or pushing the page', async ({
  page,
}) => {
  const card = await openCard(page, 'dock');
  const dock = card.getByRole('navigation', { name: 'Apps' });
  const height = (await boxOf(dock)).height;
  const icon = card.getByRole('button', { name: 'Calendar' });
  const box = await boxOf(icon);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await expect.poll(async () => (await boxOf(icon)).width).toBeGreaterThan(69);
  await page.waitForTimeout(500);
  const still = await record(icon, 'width', () => page.waitForTimeout(100), 300);
  expect(biggestStep(still)).toBeLessThan(0.1);
  expect((await boxOf(dock)).height).toBe(height);
  await icon.click();
  await expect(icon).toHaveAttribute('aria-current', 'page');
});

test('the tilt card leans, its button still works, and it lies flat again', async ({ page }) => {
  const card = await openCard(page, 'tilt-card');
  const button = card.getByRole('button', { name: 'Add to bag' });
  const leaning = card.locator('.transform-3d').first();
  const turn = () => leaning.evaluate((node) => getComputedStyle(node).transform);
  await button.hover();
  await expect.poll(turn).toContain('matrix3d');
  await button.click();
  await page.mouse.move(2, 2);
  await expect.poll(turn).toBe('none');
});

test('expandable rows open smoothly, also when you change your mind', async ({ page }) => {
  const card = await openCard(page, 'expandable-list');
  const row = card.getByRole('button', { name: /Peak/ });
  const heights = await record(card.getByRole('list'), 'height', async () => {
    for (let click = 0; click < 3; click += 1) {
      await row.click();
      await page.waitForTimeout(90);
    }
  });
  await expect(row).toHaveAttribute('aria-expanded', 'true');
  expect(biggestStep(heights)).toBeLessThan(30);
  expect((await boxOf(card.getByRole('list'))).height).toBeLessThan((await boxOf(card)).height);
});

test('sent text turns to dust, and comes back after a failure', async ({ page }) => {
  const card = await openCard(page, 'vanishing-input');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const field = card.getByRole('textbox', { name: 'Your question' });
  await field.fill('Where is it?');
  await field.press('Enter');
  const grains = () =>
    card.locator('canvas').evaluate((node) => {
      if (!(node instanceof HTMLCanvasElement) || node.width === 0) return 0;
      const data = node.getContext('2d')?.getImageData(0, 0, node.width, node.height).data ?? [];
      return data.filter((value, index) => index % 4 === 3 && value > 0).length;
    });
  await expect.poll(grains, { intervals: [30] }).toBeGreaterThan(20);
  await expect(card.getByText(/^Not sent/)).toBeVisible();
  await expect(field).toHaveValue('Where is it?');
  expect(await grains()).toBe(0);
});

test('the nearest edge of each card lights up', async ({ page }) => {
  const card = await openCard(page, 'glow-border');
  const light = card.locator('[aria-hidden].rounded-\\[inherit\\]').first();
  const strength = () => light.evaluate((node) => Number(getComputedStyle(node).opacity));
  await page.mouse.move(2, 2);
  await expect.poll(strength).toBeLessThan(0.05);
  await card.getByText('Fast').hover();
  await expect.poll(strength).toBeGreaterThan(0.95);
});
