import { AxeBuilder } from '@axe-core/playwright';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const stage = (page: Page) => page.locator('section[aria-label$=", live"]');

async function open(page: Page) {
  await page.goto('/components/agent-crew/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.locator('[data-settings]').locator('input').first()).toBeAttached();
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`agent-crew fits and is accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const reader = new AxeBuilder({ page }).include('section[aria-label$=", live"]');
    await expect.poll(async () => (await reader.analyze()).violations).toEqual([]);
  });
}

test('the pill opens into the whole crew, and closes again while it still moves', async ({
  page,
}) => {
  await open(page);
  await stage(page).getByRole('button', { name: /demo$/ }).click();
  const pill = stage(page).getByRole('button', { name: /^(Moving|Bringing)/ });
  const card = stage(page).getByRole('region', { name: /^(Moving|Bringing)/ });
  await stage(page).getByRole('button', { name: /^Otto/ }).click();
  await expect(
    stage(page).getByText('ask me before you round one', { exact: false }),
  ).toBeVisible();
  const large = (await card.boundingBox())!;
  await pill.click();
  await expect.poll(async () => (await card.boundingBox())!.height).toBe(48);
  expect((await card.boundingBox())!.width).toBeLessThan(large.width - 80);
  // Changing your mind on the way.
  for (let click = 0; click < 3; click += 1) {
    await pill.click();
    await page.waitForTimeout(90);
  }
  await expect(pill).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(async () => (await card.boundingBox())!.width).toBe(large.width);
});
