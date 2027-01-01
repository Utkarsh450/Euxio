import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['agent-orb', 'dust-away', 'node-editor'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`all three fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      await expect(stage(page).getByRole('button').first()).toBeVisible();
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the orb goes from one state to the next, and rests when it is done', async ({ page }) => {
  await open(page, 'agent-orb');
  const orb = stage(page).getByRole('button', { name: /Go to the next state/ });
  for (const state of ['Listening', 'Thinking', 'Speaking', 'Done']) {
    await expect(stage(page).getByRole('status')).toHaveText(state);
    if (state !== 'Done') await orb.click();
  }
});

test('a file turns to dust, and undo brings it back in the middle of it', async ({ page }) => {
  await open(page, 'dust-away');
  const remove = stage(page).getByRole('button', { name: 'Delete Tulip field.jpg' });
  const undo = stage(page).getByRole('button', { name: 'Undo' });
  const files = stage(page).getByRole('list', { name: 'Files' });
  await expect(remove).toBeVisible();
  const before = (await files.boundingBox())?.height ?? 0;
  await remove.click();
  await expect(undo).toBeFocused();
  await page.waitForTimeout(350);
  await undo.click();
  await expect(remove).toBeVisible();
  await expect.poll(async () => (await files.boundingBox())?.height).toBeCloseTo(before, 0);
  await remove.click();
  await expect.poll(async () => (await files.boundingBox())?.height).toBeCloseTo(before * 0.75, 0);
});

test('a wire is pulled from card to card, and a card takes its wires along', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'node-editor');
  const port = stage(page).getByRole('button', { name: 'Connect Date of Ask supplier' });
  const mail = stage(page).getByRole('button', { name: /^Write customer/ });
  const cut = stage(page).getByRole('button', {
    name: 'Disconnect Ask supplier from Write customer',
  });
  const [from, to] = [await port.boundingBox(), await mail.boundingBox()];
  if (!from || !to) throw new Error('Not on the page');
  await expect(cut).toHaveCount(0);
  await page.mouse.move(from.x + from.width - 5, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 4, to.y + to.height * 1.75, { steps: 8 });
  await page.mouse.up();
  await expect(cut).toHaveCount(1);
  // The board itself has not moved along.
  expect((await mail.boundingBox())?.x).toBeCloseTo(to.x, 0);
  await page.mouse.move(to.x + 40, to.y + 16);
  await page.mouse.down();
  await page.mouse.move(to.x + 40, to.y + 96, { steps: 6 });
  await page.mouse.up();
  const top = async () => (await mail.boundingBox())?.y ?? 0;
  await expect.poll(async () => Math.abs((await top()) - to.y - 80)).toBeLessThan(2);
});

test('a wire dropped on the free board adds the next card, or jumps back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'node-editor');
  const port = stage(page).getByRole('button', { name: 'Connect Date of Ask supplier' });
  const from = await port.boundingBox();
  if (!from) throw new Error('Not on the page');
  const pull = async () => {
    await page.mouse.move(from.x + from.width - 5, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width + 90, from.y + 90, { steps: 8 });
    await page.mouse.up();
  };
  const loose = stage(page).locator('[data-loose]');
  await pull();
  await page.keyboard.press('Escape');
  await expect(stage(page).getByRole('group', { name: 'Add a card' })).toHaveCount(0);
  await expect(loose).toHaveAttribute('d', '');
  await pull();
  await stage(page).getByRole('button', { name: 'Ask the agent' }).click();
  await expect(stage(page).getByRole('button', { name: /^Ask the agent/ })).toBeVisible();
  const cut = { name: 'Disconnect Ask supplier from Ask the agent' };
  await expect(stage(page).getByRole('button', cut)).toHaveCount(1);
  await expect(loose).toHaveAttribute('d', '');
});
