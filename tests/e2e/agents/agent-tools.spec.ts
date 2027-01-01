import { AxeBuilder } from '@axe-core/playwright';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const all = ['agent-thinking', 'agent-browser', 'agent-checkpoints', 'model-picker', 'agent-evals'];
const stage = (page: Page) => page.locator('section[aria-label$=", live"]');

async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  // The demo has loaded once its settings are there.
  await expect(page.locator('[data-settings]').locator('input').first()).toBeAttached();
}

for (const slug of all) {
  test(`${slug} is accessible in both themes and fits a very small phone`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, theme] of [
      [320, 'light'],
      [1280, 'dark'],
    ] as const) {
      await showTheme(page, theme);
      await page.setViewportSize({ width, height: 800 });
      if (width === 320) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      await expect(page.locator('[data-settings]').locator('input').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const reader = new AxeBuilder({ page }).include('section[aria-label$=", live"]');
      // The squares change color while the tests run.
      await expect.poll(async () => (await reader.analyze()).violations).toEqual([]);
    }
  });
}

test('the thoughts pass by, fold into one line, and open again', async ({ page }) => {
  await open(page, 'agent-thinking');
  const button = stage(page).getByRole('button', { name: /^Th(inking|ought)/ });
  await expect(button).toHaveAccessibleName('Thinking');
  await expect(button).toHaveAccessibleName(/^Thought for \d+ seconds$/, { timeout: 20_000 });
  const last = stage(page).getByText(/^So it is the one by the bridge/);
  // Playwright does not know `inert`, so it is asked for by name.
  const asleep = stage(page)
    .locator('[inert]')
    .filter({ hasText: 'So it is the one by the bridge' });
  await expect(asleep).toHaveCount(1);
  await button.click();
  await expect(asleep).toHaveCount(0);
  await expect(stage(page).getByText(/^They want to move Friday/)).toBeInViewport();
  // It still opens meanwhile, so the end moves on a little.
  await expect(async () => {
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ timeout: 300 });
  }).toPass({ timeout: 5000 });
});

test('nobody can click in the page of an agent before they take over', async ({ page }) => {
  await open(page, 'agent-browser');
  const rye = stage(page).getByRole('button', { name: 'Rye, $6' });
  await expect(stage(page).locator('[data-pointer]')).toContainText('Buyer');
  const asleep = stage(page).locator('[inert]').filter({ hasText: 'Rye' });
  await expect(asleep).toHaveCount(1);
  await stage(page).getByRole('button', { name: 'Take over' }).click();
  await expect(stage(page).locator('[data-pointer]')).toHaveCount(0);
  await expect(asleep).toHaveCount(0);
  await rye.click();
  await expect(rye).toHaveAttribute('aria-pressed', 'true');
  await stage(page).getByRole('button', { name: 'Give back' }).click();
  await expect(stage(page).locator('[data-pointer]')).toHaveCount(1);
});

test('going back asks first, survives a failure, and leaves the way forward', async ({ page }) => {
  await open(page, 'agent-checkpoints');
  const fails = page.getByRole('checkbox', { name: 'Make it fail' });
  await fails.check();
  await stage(page).getByRole('button', { name: 'Go back to Added delivery days' }).press('Enter');
  await stage(page).getByRole('button', { name: 'Go back', exact: true }).click();
  await expect(stage(page).getByRole('alert')).toHaveText('A file is open in another program.');
  await fails.uncheck();
  await stage(page).getByRole('button', { name: 'Try again' }).click();
  await expect(stage(page).locator('[aria-current="step"]')).toContainText('Added delivery days');
  await expect(
    stage(page).getByRole('button', { name: 'Go forward to Moved paying to the end' }),
  ).toBeAttached();
});

test('the arrow keys choose a model, and skip a locked one', async ({ page }) => {
  await open(page, 'model-picker');
  await page.getByRole('checkbox', { name: 'Lock the deep one' }).check();
  await stage(page).getByRole('radio', { name: 'Daily' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(stage(page).getByRole('radio', { name: 'Sprint' })).toBeChecked();
  await expect(stage(page).getByRole('radio', { name: 'Deep' })).toBeDisabled();
});

test('the arrow keys move through the tests, also down a row', async ({ page }) => {
  await open(page, 'agent-evals');
  const square = (id: number) => stage(page).locator(`[data-square="${id}"]`);
  await square(0).focus();
  await page.keyboard.press('ArrowDown');
  const [first, below] = [
    await square(0).boundingBox(),
    await page.locator(':focus').boundingBox(),
  ];
  expect(below?.x).toBeCloseTo(first?.x ?? 0, 0);
  expect(below?.y).toBeGreaterThan(first?.y ?? 0);
  await page.keyboard.press('End');
  await expect(square(47)).toBeFocused();
});
