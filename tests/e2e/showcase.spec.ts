import { siteConfig } from '../../src/shared/config/site.config';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { counts } from './counts';
import { LIVE, openCard } from './open-card';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

test('card stack can be swiped, and a small drag changes nothing', async ({ page }) => {
  const front = (await openCard(page, 'card-stack')).locator('[aria-current="true"]');
  await front.scrollIntoViewIfNeeded();
  const swipe = async (distance: number) => {
    const box = await front.boundingBox();
    if (!box) throw new Error('No front card');
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 12 });
    await page.waitForTimeout(150);
    await page.mouse.up();
  };
  await swipe(-120);
  await expect(front).toHaveAccessibleName('Bloom, 2 of 4');
  await page.waitForTimeout(600);
  await swipe(20);
  await page.waitForTimeout(300);
  await expect(front).toHaveAccessibleName('Bloom, 2 of 4');
  await swipe(120);
  await expect(front).toHaveAccessibleName('Peak, 1 of 4');
});

test('voice note records a real sound while held, plays it and deletes it', async ({ page }) => {
  const card = await openCard(page, 'voice-note');
  const record = card.getByRole('button', { name: 'Hold to record' });
  await record.scrollIntoViewIfNeeded();
  await record.hover();
  await page.mouse.down();
  // Chrome can take a while to open its pretend microphone when many tests run at once.
  await expect(card.getByText('‹ Slide to cancel')).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  // Letting go somewhere else must still finish.
  await page.mouse.move(1270, 5);
  await page.mouse.up();

  const play = card.getByRole('button', { name: 'Play recording' });
  await expect(play).toBeVisible();
  // The player fades in, so its colors only count once it has settled.
  await expect(async () => {
    const { violations } = await new AxeBuilder({ page }).include(LIVE).analyze();
    expect(violations).toEqual([]);
  }).toPass({ timeout: 5000 });
  await play.click();
  await expect
    .poll(() => card.locator('audio').evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThan(0.2);
  await card.getByRole('button', { name: 'Delete recording' }).click();
  await expect(record).toBeVisible();
});

test('sliding left throws a voice note away', async ({ page }) => {
  const card = await openCard(page, 'voice-note');
  const record = card.getByRole('button', { name: 'Hold to record' });
  await record.scrollIntoViewIfNeeded();
  const box = await record.boundingBox();
  if (!box) throw new Error('No record button');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await expect(card.getByText('‹ Slide to cancel')).toBeVisible({ timeout: 15_000 });
  await page.mouse.move(x - 120, y, { steps: 8 });
  await expect(card.getByText('Let go to cancel')).toBeVisible();
  await page.mouse.up();
  await expect(record).toHaveText('Hold to record');
  await expect(card.getByRole('button', { name: 'Play recording' })).toHaveCount(0);
});

test('slide to confirm needs a real slide, then pays', async ({ page }) => {
  const card = await openCard(page, 'slide-to-confirm');
  const handle = card.locator('[data-slide-handle]');
  await handle.scrollIntoViewIfNeeded();
  const slide = async (distance: number) => {
    const box = await handle.boundingBox();
    if (!box) throw new Error('No handle');
    const x = box.x + 24;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 10 });
    await page.mouse.up();
  };
  await slide(60);
  await expect(card.getByRole('slider')).toHaveValue('0');
  await slide(170);
  // The first one belongs to the slider, the second to its Install button.
  const status = card.getByRole('status').first();
  await expect(status).toHaveText('Paying');
  await expect(status).toHaveText('Paid');
  expect((await new AxeBuilder({ page }).include(LIVE).analyze()).violations).toEqual([]);
});

test('toasts fan out, and a swipe dismisses one', async ({ page }) => {
  const card = await openCard(page, 'toast');
  const front = card.getByRole('listitem').filter({ hasText: 'Export failed' });
  await front.scrollIntoViewIfNeeded();
  const saved = card.getByRole('listitem').filter({ hasText: 'Changes saved' });
  const gap = async () => {
    const [a, b] = await Promise.all([front.boundingBox(), saved.boundingBox()]);
    return a && b ? a.y - b.y : 0;
  };
  expect(await gap()).toBeLessThan(40);
  await front.hover();
  await expect.poll(gap).toBeGreaterThan(120);
  const box = await front.boundingBox();
  if (!box) throw new Error('No toast');
  await page.mouse.move(box.x + 90, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 260, box.y + 20, { steps: 10 });
  await page.mouse.up();
  await expect(front).toHaveCount(0);
  await expect(saved).toBeVisible();
});

test('one-time code recovers from a wrong code', async ({ page }) => {
  const card = await openCard(page, 'one-time-code');
  const field = card.getByRole('textbox', { name: 'One-time code' });
  await field.click();
  await page.keyboard.type('1111');
  await expect(card.getByText('Wrong code. Try again.')).toBeVisible();
  await page.keyboard.type('4821');
  await expect(card.getByText('Verified')).toBeVisible();
});

test('the library menu fits, passes axe and leads to the new pages', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Components', exact: true }).hover();
  const header = page.getByRole('banner');
  await expect(header.getByRole('link', { name: /^Blocks/ })).toBeInViewport({ ratio: 1 });
  expect((await new AxeBuilder({ page }).include('header').analyze()).violations).toEqual([]);
  await header.getByRole('link', { name: /^Agent kits/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Teach your agent good taste');
  await header.getByRole('link', { name: 'Pricing' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free while we build');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('every install button copies a command for a component that really exists', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const slugs = new Set<string>();
  for (const address of ['/', '/?show=blocks']) {
    await page.goto(address);
    const buttons = page
      .locator('#showcase')
      .getByRole('button', { name: /^Copy install command/ });
    await expect(buttons).toHaveCount(
      address === '/' ? counts.shown.components : counts.shown.blocks,
    );
    for (const button of await buttons.all()) {
      await button.click();
      // The clipboard itself, because the "Copied" message is gone after two seconds.
      const wanted = (await button.getAttribute('title')) ?? 'no command';
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(wanted);
      const slug = wanted.replace(`npx ${siteConfig.packageName} add `, '');
      const item: unknown = await (await page.request.get(`/r/${slug}.json`)).json();
      expect(item).toMatchObject({ name: slug });
      slugs.add(slug);
    }
  }
  expect(slugs.size).toBe(counts.shown.components + counts.shown.blocks);
});

test('the three tabs switch, and their address can be shared', async ({ page }) => {
  const cards = page.locator('#showcase li[id]');
  const tabs = page.getByRole('navigation', { name: 'Library' });
  await expect(cards).toHaveCount(counts.shown.components);
  await cards.last().scrollIntoViewIfNeeded();
  await tabs.getByRole('link', { name: /^Blocks/ }).click();
  await expect(cards).toHaveCount(counts.shown.blocks);
  await expect(cards.first()).toBeInViewport();
  await page.reload();
  await expect(cards).toHaveCount(counts.shown.blocks);
  // A link to one component opens its tab and goes to it.
  await page.goto('/');
  await page.goto('/pricing');
  await page.goto('/#huddle');
  await expect(page.locator('#huddle')).toBeInViewport();
  await tabs.getByRole('link', { name: /^Inspirational/ }).click();
  await expect(
    page.locator('#showcase').getByRole('link', { name: 'See all designs' }),
  ).toBeVisible();
  await expect(cards).toHaveCount(0);
  await tabs.getByRole('link', { name: /^Components/ }).click();
  await expect(cards).toHaveCount(counts.shown.components);
});

test('a menu opens over the next card, and can be used there', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/#assignee-picker');
  const card = page.locator('#assignee-picker');
  await card.getByRole('button', { name: /^Assignees/ }).click();
  const last = card.locator('fieldset').getByRole('checkbox').last();
  await expect(last).toBeChecked();
  // A real click: it fails when another card covers the row.
  await card.locator('fieldset label').last().click();
  await expect(last).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the home page shows a few, and leads to all of them', async ({ page }) => {
  await expect(page.locator('#widgets')).toHaveCount(0);
  await page.getByRole('link', { name: `Browse all ${counts.components} components` }).click();
  await expect(page).toHaveURL(/\/components\/[\w-]+\?show=components$/);
  await expect(page.locator(LIVE)).toBeVisible();
});

test('all three types fit on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?show=inspirational');
  const tabs = page.getByRole('navigation', { name: 'Library' }).getByRole('link');
  await tabs.first().scrollIntoViewIfNeeded();
  await expect(tabs).toHaveCount(3);
  for (const tab of await tabs.all()) await expect(tab).toBeInViewport({ ratio: 1 });
  expect((await new AxeBuilder({ page }).include('#showcase').analyze()).violations).toEqual([]);
});
