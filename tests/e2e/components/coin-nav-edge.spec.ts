import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['coin-toss', 'living-nav', 'voice-edge'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}
async function middleOf(page: Page, what: string) {
  const one = stage(page).locator(what).first();
  await one.scrollIntoViewIfNeeded();
  const box = await one.boundingBox();
  if (!box) throw new Error(`${what} is not on the page`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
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
      await expect(stage(page).getByRole('button').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('a flicked coin is caught, a weak one comes back, and a press works too', async ({ page }) => {
  await open(page, 'coin-toss');
  await stage(page).getByRole('button', { name: 'Send $20 to Ravi' }).hover();
  const coin = await middleOf(page, '[data-grip]');
  const ravi = await middleOf(page, '[data-face="ravi"]');
  async function flick(much: number, pause: number) {
    await page.mouse.move(coin.x, coin.y);
    await page.mouse.down();
    for (let i = 1; i <= 6; i += 1) {
      await page.mouse.move(
        coin.x + (ravi.x - coin.x) * much * i,
        coin.y + (ravi.y - coin.y) * much * i,
      );
      await page.waitForTimeout(pause);
    }
    await page.mouse.up();
  }
  await flick(0.01, 40);
  await page.waitForTimeout(900);
  await expect(stage(page).getByText('Flick the coin at someone')).toBeVisible();
  await flick(0.07, 8);
  await expect(stage(page).getByText('Ravi got $20')).toBeVisible({ timeout: 5000 });
  await expect(stage(page).getByText('Flick the coin at someone')).toBeVisible();
  await page.waitForTimeout(600);
  await stage(page).getByRole('button', { name: 'Send $20 to Theo' }).click();
  await expect(stage(page).getByText('Theo got $20')).toBeVisible({ timeout: 5000 });
});

test('the ink follows, also when you change your mind in the middle', async ({ page }) => {
  await open(page, 'living-nav');
  const place = (name: string) => stage(page).getByRole('button', { name, exact: true });
  await place('Me').click();
  await page.waitForTimeout(120);
  await place('Find').click();
  await expect(place('Find')).toHaveAttribute('aria-current', 'page');
  await expect(stage(page).locator('[aria-current]')).toHaveCount(1);
  // The color of the ink is in the icon it went to, and in no other.
  await page.waitForTimeout(1100);
  const share = async (name: string) => {
    const box = await place(name).locator('[data-place]').boundingBox();
    if (!box) throw new Error(name);
    const shot = await page.screenshot({ clip: box });
    return page.evaluate(
      async (data) => {
        const picture = await createImageBitmap(await (await fetch(data)).blob());
        const canvas = new OffscreenCanvas(picture.width, picture.height);
        const pen = canvas.getContext('2d');
        pen?.drawImage(picture, 0, 0);
        const all = pen?.getImageData(0, 0, picture.width, picture.height).data ?? [];
        let inked = 0;
        for (let i = 0; i < all.length; i += 4)
          if (
            Math.max(all[i] ?? 0, all[i + 1] ?? 0, all[i + 2] ?? 0) -
              Math.min(all[i] ?? 0, all[i + 1] ?? 0, all[i + 2] ?? 0) >
            90
          )
            inked += 1;
        return inked / (all.length / 4);
      },
      `data:image/png;base64,${shot.toString('base64')}`,
    );
  };
  expect(await share('Find')).toBeGreaterThan(0.12);
  expect(await share('Me')).toBeLessThan(0.02);
});

test('the edge goes through its states and always says which', async ({ page }) => {
  await open(page, 'voice-edge');
  const said = stage(page).getByRole('status');
  await expect(said).toHaveText('Listening');
  await expect(stage(page).locator('canvas')).toBeVisible();
  for (const state of ['Thinking', 'Speaking', 'Done', 'Ready']) {
    await stage(page)
      .getByRole('button', { name: /^Go on/ })
      .click();
    await expect(said).toHaveText(state);
  }
});
