import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';
import { biggestStep, boxOf, record } from './record';

/* On their own pages, where some demos are shown larger. */
async function openPage(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('like button opens for the first like and closes again, without a jump', async ({ page }) => {
  await openPage(page, 'like-button');
  const like = page.getByRole('button', { name: /^Like/ }).first();
  const before = (await boxOf(like)).width;
  const samples = await record(
    like,
    'width',
    async () => {
      for (let press = 0; press < 5; press += 1) {
        await like.press('Enter');
        await page.waitForTimeout(110);
      }
    },
    1500,
  );
  expect(biggestStep(samples)).toBeLessThan(14);
  await expect(like).toHaveAccessibleName('Like 1');
  await expect(like).toHaveAttribute('aria-busy', 'false');
  expect((await boxOf(like)).width).toBeGreaterThan(before + 10);
});

test(
  'star rating pours the color to the pointer and keeps where the drag ends',
  { tag: '@graphics' },
  async ({ page }) => {
    await openPage(page, 'star-rating');
    const bar = await boxOf(page.locator('[data-stars]'));
    const y = bar.y + bar.height / 2;
    const at = (part: number) => bar.x + bar.width * part;
    const samples = await record(page.locator('[data-fill]'), 'clipRight', async () => {
      await page.mouse.move(at(0.1), y);
      await page.mouse.down();
      await page.mouse.move(at(0.95), y, { steps: 12 });
      await page.mouse.move(at(0.7), y, { steps: 6 });
      await page.mouse.up();
      await page.mouse.move(0, 0);
    });
    // Percent of the bar. One star is 20.
    expect(biggestStep(samples)).toBeLessThan(20);
    expect(samples.at(-1)?.[1]).toBeCloseTo(20, 0);
    await expect(page.getByRole('radio', { name: /^4 stars/ })).toBeChecked();
  },
);

test('music card slides the record out and turns it with the hand', async ({ page }) => {
  await openPage(page, 'music-card');
  const disc = page.locator('[data-disc]');
  const toggle = page.getByRole('button', { name: /^(Play|Pause) Soft Focus/ });
  const samples = await record(disc, 'left', async () => {
    for (let press = 0; press < 5; press += 1) {
      await toggle.press('Enter');
      await page.waitForTimeout(100);
    }
  });
  expect(biggestStep(samples)).toBeLessThan(22);
  await expect(toggle).toHaveAccessibleName('Pause Soft Focus');

  const box = await boxOf(disc);
  const [x, y, radius] = [box.x + box.width / 2, box.y + box.height / 2, box.width * 0.4];
  const angle = () =>
    page.locator('[data-record]').evaluate((it) => {
      const { a, b } = new DOMMatrix(getComputedStyle(it).transform);
      return (Math.atan2(b, a) * 180) / Math.PI;
    });
  const position = page.getByRole('slider', { name: 'Position in Soft Focus' });
  const song = Number(await position.inputValue());
  await page.mouse.move(x, y - radius);
  await page.mouse.down();
  const start = await angle();
  await page.waitForTimeout(200);
  // It stands still while a hand holds it.
  expect(await angle()).toBeCloseTo(start, 1);
  for (let step = 1; step <= 9; step += 1) {
    const turned = (step * Math.PI) / 18;
    await page.mouse.move(x + Math.sin(turned) * radius, y - Math.cos(turned) * radius);
  }
  const turned = ((await angle()) - start + 360) % 360;
  expect(Math.abs(turned - 90)).toBeLessThan(2);
  await page.mouse.up();
  expect(Number(await position.inputValue())).toBeGreaterThanOrEqual(song + 2);
});

test('share drops can turn around while they fall, and share', async ({ page }) => {
  await openPage(page, 'share-drops');
  const picture = page.getByRole('button', { name: 'Share Dunes at noon' });
  const drop = page.locator('[data-drop="1"]');
  const samples = await record(
    drop,
    'top',
    async () => {
      for (let press = 0; press < 5; press += 1) {
        await picture.press('Enter');
        await page.waitForTimeout(220);
      }
    },
    1200,
  );
  expect(biggestStep(samples)).toBeLessThan(28);
  await page.getByRole('button', { name: 'Copy the link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(picture).toBeFocused();
  await expect(drop).toBeHidden();
});

test('notification pile opens, folds and lets go of a flicked message', async ({ page }) => {
  await openPage(page, 'notification-pile');
  const more = page.getByRole('button', { name: /^Show/ });
  const last = page.locator('[data-row="paid"]');
  const samples = await record(last, 'top', async () => {
    for (let press = 0; press < 5; press += 1) {
      await more.press('Enter');
      await page.waitForTimeout(90);
    }
  });
  expect(biggestStep(samples)).toBeLessThan(60);
  const row = page.locator('[data-row="invite"]');
  const box = await boxOf(row);
  const [x, y] = [box.x + 120, box.y + box.height / 2];
  // A short, slow pull springs back.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 10 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect.poll(async () => Math.round((await boxOf(row)).x)).toBe(Math.round(box.x));
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 160, y, { steps: 10 });
  await page.mouse.up();
  await expect(row).toHaveCount(0);
  await expect(more).toHaveText('Show less');
  // The next one takes its place. The pile stays in the middle, so only the distance counts.
  const top = async (id: string) => (await boxOf(page.locator(`[data-row="${id}"]`))).y;
  await expect.poll(async () => Math.round((await top('theo')) - (await top('mina')))).toBe(72);
});

test('event calendar grows a day into a card, and back', async ({ page }) => {
  await openPage(page, 'event-calendar');
  const day = page.locator('[data-day="2027-01-14"]');
  await day.click();
  const sheet = page.locator('[data-sheet]');
  const samples = await record(sheet, 'width', async () => {});
  const last = samples.at(-1)?.[1] ?? 0;
  expect(last).toBeGreaterThan(250);
  expect(biggestStep(samples)).toBeLessThan(70);
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  // Quickly closed and opened again, it ends in the right place.
  for (let time = 0; time < 3; time += 1) {
    await page.keyboard.press('Escape');
    await expect(day).toBeFocused();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(700);
  expect((await boxOf(sheet)).width).toBeCloseTo(last, 0);
});

test('cohort chart moves its ring from square to square', async ({ page }) => {
  await openPage(page, 'cohort-chart');
  await page.locator('[data-cell="0-0"]').focus();
  const ring = page.locator('[data-ring]');
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(700);
  const [cell, around] = [await boxOf(page.locator('[data-cell="0-4"]')), await boxOf(ring)];
  expect(Math.abs(around.x + around.width / 2 - cell.x - cell.width / 2)).toBeLessThan(1);
  await expect(page.getByText('31% of January stayed')).toBeVisible();
  // The guide of the lines stands over the same column.
  const guide = await boxOf(page.locator('[data-guide]'));
  expect(Math.abs(guide.x - cell.x - cell.width / 2)).toBeLessThan(3);
});

const slugs = [
  'like-button',
  'star-rating',
  'music-card',
  'share-drops',
  'notification-pile',
  'event-calendar',
  'cohort-chart',
];

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the new components are readable in ${colorScheme} mode and fit a phone`, async ({
    page,
  }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await openPage(page, 'like-button');
    for (const slug of slugs) {
      await page.goto(`/components/${slug}/`);
      const start = { 'share-drops': /^Share/, 'music-card': /^Play S/, 'like-button': /^Like/ }[
        slug
      ];
      if (start) await page.getByRole('button', { name: start }).first().click();
      if (slug === 'notification-pile') await page.getByRole('button', { name: /^Show/ }).click();
      if (slug === 'event-calendar') await page.locator('[data-day="2027-01-14"]').click();
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(wide, `${slug} is not wider than the phone`).toBeLessThanOrEqual(0);
    }
  });
}
