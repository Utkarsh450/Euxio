import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['voice-beads', 'dot-tree'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`both fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      await expect(stage(page).getByRole('button').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the beads go through every state, and drain away', async ({ page }) => {
  await open(page, 'voice-beads');
  const said = stage(page).getByRole('status');
  await expect(said).toHaveText('Listening');
  await stage(page).getByRole('button', { name: 'Go on to thinking' }).click();
  await expect(said).toHaveText('Thinking');
  await stage(page).getByRole('button', { name: 'Stop' }).click();
  await expect(said).toHaveText('Ready');
  await expect(stage(page).getByRole('button', { name: 'Start talking' })).toBeVisible();
});

test('the tree grows with each walk', async ({ page }) => {
  await open(page, 'dot-tree');
  const tree = stage(page).getByRole('progressbar');
  await expect(tree).toHaveAttribute('value', '70');
  await stage(page).locator('canvas').click();
  for (let i = 0; i < 6; i += 1)
    await stage(page).getByRole('button', { name: 'One more walk' }).click();
  await expect(tree).toHaveAttribute('value', '100');
  await expect(stage(page).getByRole('button', { name: 'One more walk' })).toBeDisabled();
});
