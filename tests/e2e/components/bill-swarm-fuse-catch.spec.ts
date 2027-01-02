import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['split-bill', 'swarm-select', 'fuse-button', 'catch-chart'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}
async function middleOf(page: Page, what: string) {
  const box = await stage(page).locator(what).first().boundingBox();
  if (!box) throw new Error(`${what} is not on the page`);
  return { ...box, midX: box.x + box.width / 2, midY: box.y + box.height / 2 };
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`all four fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      await expect(
        stage(page)
          .getByRole(slug === 'swarm-select' ? 'combobox' : 'button')
          .first(),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the bill prints, and a part is torn off by hand', async ({ page }) => {
  await open(page, 'split-bill');
  await stage(page).getByRole('button', { name: 'Print bill' }).click();
  const jonas = stage(page).getByRole('button', { name: /^Jonas/ });
  await expect(jonas).toHaveAttribute('aria-disabled', 'false', { timeout: 6000 });
  const paper = await middleOf(page, 'canvas');
  const [x, y] = [paper.midX + 80, paper.y + 190];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 70, y + 90, { steps: 12 });
  await page.waitForTimeout(900);
  await page.mouse.up();
  await expect(jonas).toHaveAccessibleName('Jonas, $29.63, paid');
  await expect(stage(page).getByRole('status')).toHaveText('Jonas paid $29.63. $46.27 left.');
});

test('the swarm builds the list, can turn around, and never widens the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await open(page, 'swarm-select');
  const select = stage(page).getByRole('combobox');
  const list = stage(page).getByRole('listbox');
  await select.click();
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await select.press('Escape');
  await expect(list).toBeHidden();
  await select.click();
  await expect(list).toBeVisible();
  await stage(page)
    .getByRole('option', { name: /Plum jam/ })
    .click();
  await expect(select).toHaveAccessibleName('Mood Plum jam');
  await expect(list).toBeHidden();
});

test('the fuse goes out when it is let go, and goes off when it is held', async ({ page }) => {
  await open(page, 'fuse-button');
  const button = stage(page).getByRole('button', { name: /Hold to delete/ });
  // Waits until the button has stopped moving.
  await button.hover();
  await page.mouse.down();
  await expect(stage(page).getByRole('button', { name: 'Keep holding' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await page.waitForTimeout(1600);
  await expect(button).toHaveText('Hold to delete project');
  await page.mouse.down();
  await expect(stage(page).getByRole('status')).toHaveText('Project deleted', { timeout: 5000 });
  await page.mouse.up();
});

test('dots are caught with a loop, and with the keys', async ({ page }) => {
  await open(page, 'catch-chart');
  const { midX, midY, width } = await middleOf(page, 'canvas');
  await page.mouse.move(midX + width * 0.2, midY);
  await page.mouse.down();
  for (let i = 1; i <= 20; i += 1) {
    const turn = (i / 21) * Math.PI * 2;
    await page.mouse.move(midX + Math.cos(turn) * width * 0.2, midY + Math.sin(turn) * 70);
  }
  await page.mouse.up();
  const back = stage(page).getByRole('button', { name: 'Put back' });
  await expect(stage(page).getByRole('status')).toHaveText(/^\d+ orders, \d+% of all\. /);
  await stage(page).getByRole('radio', { name: 'Meal' }).check({ force: true });
  await expect(stage(page).getByRole('status')).toHaveText(/Lunch \d+/);
  await back.click();
  await expect(back).toHaveCount(0);
  const plot = stage(page).getByRole('button', { name: /^Which orders/ });
  await expect(plot).toBeFocused();
  for (const key of ['ArrowLeft', 'ArrowLeft', '+', 'Enter']) await page.keyboard.press(key);
  await expect(back).toBeVisible();
  await plot.press('Escape');
  await expect(back).toHaveCount(0);
});
