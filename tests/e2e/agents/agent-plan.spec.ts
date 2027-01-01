import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { showTheme } from '../show-theme';

const card = (page: Page) =>
  page
    .getByRole('region', { name: /, live$/ })
    .getByRole('region')
    .first();
const handle = (page: Page, name: string) =>
  card(page).getByRole('button', { name: new RegExp(`^Move ${name}`) });
const order = (page: Page) =>
  card(page)
    .getByRole('button', { name: /^Move / })
    .evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')?.slice(5, 9)));

async function open(page: Page) {
  await page.goto('/components/agent-plan/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(card(page).getByText('Needs you', { exact: true })).toBeVisible();
}

test('a step is dragged to a new place, and the others make room', async ({ page }) => {
  await open(page);
  expect(await order(page)).toEqual(['Read', 'Writ', 'Buil', 'Try ', 'Send']);
  const from = await handle(page, 'Read').boundingBox();
  const to = await handle(page, 'Build').boundingBox();
  if (!from || !to) throw new Error('No handles');
  const x = from.x + from.width / 2;
  await page.mouse.move(x, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, to.y + to.height / 2 + 14, { steps: 20 });
  // It is under the pointer, not on its way there.
  const held = await handle(page, 'Read').boundingBox();
  expect(Math.abs((held?.y ?? 0) - to.y - 14)).toBeLessThan(6);
  await page.mouse.up();
  await expect.poll(() => order(page)).toEqual(['Writ', 'Buil', 'Read', 'Try ', 'Send']);
  await expect(handle(page, 'Read')).toHaveAccessibleName('Move Read the old page, place 3');
});

test('the keyboard alone can change the plan and reject it', async ({ page }) => {
  await open(page);
  await handle(page, 'Send').focus();
  await page.keyboard.press('Home');
  await expect.poll(async () => (await order(page))[0]).toBe('Send');
  await expect(handle(page, 'Send')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(card(page).getByRole('button', { name: /^Remove Read/ })).toBeFocused();
  await card(page).getByRole('button', { name: 'Undo' }).press('Enter');
  await expect.poll(async () => (await order(page))[0]).toBe('Send');
  await card(page).getByRole('button', { name: 'Reject' }).press('Enter');
  await expect(card(page).getByText('Rejected', { exact: true })).toBeVisible();
  await expect(card(page)).toBeFocused();
});

test('the answer gets lost, then a step fails halfway', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const approve = card(page).getByRole('button', { name: 'Approve' });
  await approve.click();
  await expect(card(page).getByText(/^No connection to the agent/)).toBeVisible();
  await approve.click();
  await expect(card(page).getByText('2 of 5 done')).toBeVisible({ timeout: 15_000 });
  await expect(card(page).getByText('Failed', { exact: true })).toHaveCount(2);
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
});

test('60 fast steps scroll inside, all finish, and the card folds', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: '60', exact: true }).check({ force: true });
  await expect(card(page).getByText('60 steps')).toBeVisible();
  const list = card(page).getByRole('list');
  expect(await list.evaluate((it) => it.scrollHeight > it.clientHeight)).toBe(true);
  await handle(page, 'Update page 1,').press('End');
  await expect(handle(page, 'Update page 1,')).toBeInViewport();
  await card(page).getByRole('button', { name: 'Approve' }).click();
  await expect(card(page).getByText('60 of 60 done')).toBeVisible({ timeout: 25_000 });
  await expect(card(page).getByRole('button', { name: 'Steps' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('a step that is moved far is in sight, also where the list was cut off', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: '60', exact: true }).check({ force: true });
  await expect(card(page).getByText('60 steps')).toBeVisible();
  const moved = handle(page, 'Update page 1,');
  await moved.press('End');
  await expect(moved).toHaveAccessibleName(/place 60$/);
  // It must stay there: for a moment, it was in sight even when this was broken.
  await page.waitForTimeout(800);
  await expect(moved).toBeInViewport({ ratio: 1 });
  await moved.press('Home');
  await expect(moved).toHaveAccessibleName(/place 1$/);
  await page.waitForTimeout(800);
  await expect(moved).toBeInViewport({ ratio: 1 });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long text and an empty plan fit a phone in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (const name of ['Long', 'None']) {
      await page.getByRole('radio', { name, exact: true }).check({ force: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      const wide = await card(page).evaluate((section) =>
        [...section.querySelectorAll('p, li, button[title="Edit"]')]
          .filter((it) => it.scrollWidth > it.clientWidth + 1)
          .map((it) => it.textContent),
      );
      expect(wide).toEqual([]);
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
    }
    await card(page).getByRole('button', { name: 'Add step' }).click();
    await page.keyboard.type('My first step');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(card(page).getByText('1 step', { exact: true })).toBeVisible();
  });
}
