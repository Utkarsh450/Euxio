import { AxeBuilder } from '@axe-core/playwright';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const all = [
  'bento-grid',
  'pricing-cards',
  'testimonial-wall',
  'comparison-table',
  'timeline',
  'announcement-bar',
];
const stage = (page: Page) => page.locator('section[aria-label$=", live"]');

const size = ({ left, right }: { left: number; right: number }) => right - left;

async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
  // The demo has loaded once its settings are there.
  await expect(
    page.locator('[data-settings]').locator('input, select, button').first(),
  ).toBeVisible();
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
      await expect(page.locator('[data-settings]').locator('input, select').first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const cut = await stage(page).evaluate((box) =>
        [...box.querySelectorAll<HTMLElement>('h3, p, th, td, button')]
          .filter(
            (part) =>
              part.offsetWidth > 1 &&
              part.textContent !== '' &&
              part.scrollWidth > part.offsetWidth + 1,
          )
          .map((part) => part.textContent),
      );
      expect(cut).toEqual([]);
      const result = await new AxeBuilder({ page })
        .include('section[aria-label$=", live"]')
        .analyze();
      expect(result.violations).toEqual([]);
    }
  });
}

test('bento tiles swap places without ever ending on top of each other', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'bento-grid');
  const tile = (name: string) => stage(page).getByRole('button', { name });
  const boxes = () =>
    stage(page)
      .getByRole('listitem')
      .evaluateAll((tiles) =>
        tiles.map((item) => {
          const { left, top, right, bottom } = item.getBoundingClientRect();
          return { left, top, right, bottom };
        }),
      );
  // Changing your mind on the way.
  for (const name of ['Moon over the rocks', 'Last ferry 21:40', 'Tulips until May']) {
    await tile(name).click();
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(700);
  await expect(tile('Tulips until May')).toHaveAttribute('aria-expanded', 'true');
  const places = await boxes();
  expect(size(places[3]!)).toBeGreaterThan(size(places[0]!) * 1.9);
  places.forEach((a, index) => {
    for (const b of places.slice(index + 1)) {
      const overlaps =
        a.left < b.right - 1 &&
        b.left < a.right - 1 &&
        a.top < b.bottom - 1 &&
        b.top < a.bottom - 1;
      expect(overlaps).toBe(false);
    }
  });
});

test('switching to yearly changes the prices and moves nothing else', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'pricing-cards');
  const button = stage(page).getByRole('button', { name: 'Try Home' });
  const before = await button.boundingBox();
  await stage(page).getByRole('radio', { name: 'Monthly' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(stage(page).getByText('$4.50')).toBeAttached();
  await page.waitForTimeout(600);
  expect(await button.boundingBox()).toEqual(before);
});

test('the testimonials drift, rest while you read, and scroll by hand without motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'testimonial-wall');
  const wall = stage(page).getByRole('region', { name: 'What people say' });
  const top = () =>
    wall
      .getByRole('list')
      .first()
      .evaluate((list) => list.getBoundingClientRect().top);
  const start = await top();
  await expect.poll(async () => Math.abs((await top()) - start)).toBeGreaterThan(5);
  await wall.hover();
  await page.waitForTimeout(800);
  const rest = await top();
  await page.waitForTimeout(500);
  expect(Math.abs((await top()) - rest)).toBeLessThan(0.5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(wall).toHaveAttribute('tabindex', '0');
  expect(await wall.evaluate((box) => box.scrollHeight > box.clientHeight)).toBe(true);
});

test('on a phone you pick which one to compare with', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, 'comparison-table');
  const head = (name: RegExp) => stage(page).getByRole('columnheader', { name });
  await expect(head(/Supermarket/)).toBeVisible();
  await expect(head(/Do it yourself/)).toBeHidden();
  await stage(page).getByRole('combobox', { name: 'Compare with' }).selectOption('Do it yourself');
  await expect(head(/Do it yourself/)).toBeVisible();
  await expect(head(/Supermarket/)).toBeHidden();
  await expect(head(/Our bakery/)).toBeVisible();
});

test('the timeline lights up each step the line reaches, and goes back again', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'timeline');
  const box = stage(page).locator('section');
  const reached = box.locator('[data-reached]');
  await expect(reached.first()).toBeVisible();
  const first = await reached.count();
  expect(first).toBeLessThan(4);
  await box.evaluate((node) => node.scrollTo(0, node.scrollHeight));
  await expect(reached).toHaveCount(4);
  await box.evaluate((node) => node.scrollTo(0, 0));
  await expect(reached).toHaveCount(first);
});

test('closing the announcement folds it, and the page below moves up', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'announcement-bar');
  const headline = stage(page).getByText('Bread, before you wake up');
  const before = (await headline.boundingBox())!.y;
  await stage(page).getByRole('button', { name: 'Next message' }).click();
  await expect(stage(page).getByText('We’re closed on Monday')).toBeVisible();
  await stage(page).getByRole('button', { name: 'Close' }).click();
  await expect(stage(page).getByRole('region', { name: 'Announcements' })).toHaveCount(0);
  expect((await headline.boundingBox())!.y).toBeLessThan(before - 40);
  await stage(page).getByRole('button', { name: 'Show the news again' }).click();
  await expect(stage(page).getByRole('region', { name: 'Announcements' })).toBeVisible();
});
