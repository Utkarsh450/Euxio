import { expect, test, type Page } from '@playwright/test';

/** Counts the tones Chrome really starts. */
async function open(page: Page, slug: string) {
  await page.addInitScript(() => {
    Object.assign(window, { tones: 0 });
    const start = Reflect.get(OscillatorNode.prototype, 'start');
    OscillatorNode.prototype.start = function count(...when) {
      Object.assign(window, { tones: Number(Reflect.get(window, 'tones')) + 1 });
      Reflect.apply(start, this, when);
    };
  });
  await page.goto(`/components/${slug}/`);
}
const tones = (page: Page) => page.evaluate(() => Number(Reflect.get(window, 'tones')));
const stage = (page: Page) => page.locator('section[aria-label$=", live"]');
const button = (page: Page) =>
  page.getByRole('button', { name: 'Sounds' }).filter({ visible: true });

test('a popup makes a sound, and the switch silences it for good', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'create-menu');
  const create = stage(page).getByRole('button', { name: 'Create', exact: true });
  await create.click();
  await expect.poll(() => tones(page)).toBe(1);
  await page.keyboard.press('Escape');
  await button(page).click();
  await expect(button(page)).toHaveAttribute('aria-pressed', 'false');
  const before = await tones(page);
  await create.click();
  await expect(stage(page).getByRole('menu')).toBeVisible();
  expect(await tones(page)).toBe(before);
  await page.reload();
  await expect(button(page)).toHaveAttribute('aria-pressed', 'false');
});

test('a demo that plays by itself stays silent', async ({ page }) => {
  await open(page, 'agent-task');
  await page.waitForTimeout(3000);
  expect(await tones(page)).toBe(0);
});

test('a phone has the switch too, on the page of a component', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, 'like-button');
  await expect(button(page)).toHaveCount(1);
  await stage(page).getByRole('button').nth(1).click();
  await expect.poll(() => tones(page)).toBeGreaterThan(0);
});
