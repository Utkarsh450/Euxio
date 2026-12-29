import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const card = (page: Page) =>
  page
    .getByRole('region', { name: /, live$/ })
    .getByRole('region')
    .first();
const press = (page: Page, name: string) => card(page).getByRole('button', { name }).click();

async function open(page: Page) {
  await page.goto('/components/agent-approval/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(card(page).getByText('Needs you', { exact: true })).toBeVisible();
}

test('a failed answer changes nothing, and the second try approves', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await press(page, 'Approve');
  await expect(card(page).getByText(/^No connection to the agent/)).toBeVisible();
  await expect(card(page).getByText('Needs you', { exact: true })).toBeVisible();
  await page.getByRole('checkbox', { name: 'Make it fail' }).uncheck();
  await press(page, 'Approve');
  await expect(card(page).getByText('Approved', { exact: true })).toBeVisible();
  await expect(card(page).getByRole('button', { name: 'Approve' })).toHaveCount(0);
  await expect(card(page).getByText(/^DELETE FROM/)).not.toBeInViewport();
  await press(page, 'Details');
  await expect(card(page).getByText(/^DELETE FROM/)).toBeInViewport();
});

test('it can be edited and rejected with the keyboard alone', async ({ page }) => {
  await open(page);
  await card(page).getByRole('button', { name: 'Edit' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.type(' -- checked');
  await page.keyboard.press('Control+Enter');
  await expect(card(page).locator('pre')).toContainText('-- checked');
  await expect(card(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(card(page).getByRole('button', { name: 'Reject' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Archive them');
  await page.keyboard.press('Enter');
  await expect(card(page).getByText('By you: “Archive them”')).toBeVisible();
});

test('the card changes its height without a jump, also when you change your mind', async ({
  page,
}) => {
  await open(page);
  const steps = await card(page).evaluate(async (section) => {
    const click = (name: string) =>
      [...section.querySelectorAll('button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
    if (!(section instanceof HTMLElement)) throw new Error('No card');
    const heights: number[] = [];
    let running = true;
    const look = () => {
      heights.push(section.offsetHeight);
      if (running) requestAnimationFrame(look);
    };
    look();
    for (const name of ['Reject', 'Back', 'Edit', 'Cancel', 'Reject', 'Back']) {
      click(name);
      await new Promise((done) => {
        setTimeout(done, 110);
      });
    }
    await new Promise((done) => {
      setTimeout(done, 700);
    });
    running = false;
    return { heights, first: heights[0], last: heights.at(-1) };
  });
  expect(steps.last).toBe(steps.first);
  const jumps = steps.heights
    .slice(1)
    .map((height, at) => Math.abs(height - (steps.heights[at] ?? 0)));
  expect(new Set(steps.heights).size).toBeGreaterThan(8);
  expect(Math.max(...jumps)).toBeLessThan(40);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long text fits a phone in ${colorScheme}, and nothing is cut off`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.getByRole('radio', { name: 'Long text' }).check({ force: true });
    await expect(card(page).getByText('60 lines. Scroll to read all of them.')).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const wide = await card(page).evaluate((section) =>
      [...section.querySelectorAll('p, dd')].filter((it) => it.scrollWidth > it.clientWidth + 1),
    );
    expect(wide).toEqual([]);
    const check = async () =>
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
    await check();
    await press(page, 'Reject');
    await check();
  });
}
