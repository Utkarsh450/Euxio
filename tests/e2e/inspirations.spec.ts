import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { person, server } from './person';
import { showTheme } from './show-theme';

/** Logs in as someone other than Ada, whose account the other tests use at the same time. */
async function fill(page: Page, title: string) {
  await page.getByLabel('Picture of the design').setInputFiles('public/art/flower.webp');
  await expect(page.getByAltText('What you chose')).toBeVisible();
  await page.getByLabel('Name', { exact: true }).fill(title);
  await page
    .getByLabel('Address', { exact: true })
    .fill(`https://${title.toLowerCase().replaceAll(' ', '-')}.design`);
  await page.getByLabel('Your name or studio').fill('Kat Studio');
  await page.getByLabel('Social link (optional)').fill('social.design/@kat');
  await page.getByLabel('What makes it special?').fill('The light moves with the time of day');
  await page.getByRole('checkbox', { name: /^I made this/ }).check();
}

test('a request goes from the form, over the review, to the home page', async ({ browser, page }, {
  repeatEachIndex,
  retry,
}) => {
  // The server takes each address only once.
  const lamp = `Night lamp ${repeatEachIndex}${retry}`;
  const maker = await person(browser, 'katherine', '/request/');
  const mine = maker.getByRole('listitem').filter({ hasText: lamp });
  await fill(maker, lamp);
  await maker.getByRole('button', { name: 'Send request' }).click();
  await expect(mine).toContainText('We’re looking at it');

  const admin = await person(browser, 'admin', '/');
  await admin.getByRole('banner').getByRole('button', { name: 'Components', exact: true }).click();
  await admin
    .getByRole('banner')
    .getByRole('link', { name: /^Approvals/ })
    .click();
  const picture = admin.getByAltText(`Sent for ${lamp}`);
  await expect
    .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(1440);
  await admin.getByRole('button', { name: `Approve ${lamp}` }).click();
  await expect(admin.getByText(`${lamp} is now under Inspirational.`)).toBeVisible();
  await maker.reload();
  await expect(mine).toContainText('On the website');

  // The person can send others straight to it.
  const post = await mine.getByRole('link', { name: /^Share on X/ }).getAttribute('href');
  await page.goto(new URL(post ?? '').searchParams.get('url') ?? '');
  const shared = page.getByRole('region', { name: 'Shared with you' });
  await expect(shared.getByRole('link', { name: new RegExp(`^${lamp}`) })).toBeVisible();

  await page.goto('/?show=inspirational');
  const card = page.locator('#showcase').getByRole('listitem').filter({ hasText: lamp });
  await expect(card).toContainText('By Kat Studio');
  await expect(card.getByRole('link', { name: /^By Kat Studio/ })).toHaveAttribute(
    'href',
    'https://social.design/@kat',
  );
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() => card.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(1440);

  // Everyone who looks counts once, also after a reload.
  const counted = page.waitForResponse(`${server}/inspirations/views`);
  await page.mouse.move(5, 5);
  expect((await counted).status()).toBe(204);
  await maker.goto('/inspirational/');
  const same = maker.getByRole('listitem').filter({ hasText: lamp });
  const countedToo = maker.waitForResponse(`${server}/inspirations/views`);
  await same.scrollIntoViewIfNeeded();
  await countedToo;
  const saved = maker.waitForResponse((answer) => answer.url().endsWith('/like') && answer.ok());
  await same.getByRole('button', { name: `Like ${lamp}` }).click();
  await expect(same.getByRole('button', { name: `Like ${lamp}` })).toContainText('1');
  await saved;
  await maker.reload();
  const again = same.getByRole('button', { name: `Like ${lamp}` });
  await expect(again).toHaveAttribute('aria-pressed', 'true');
  await expect(again).toContainText('1');
  // The like made the kept list fresh, so the views are up to date too.
  await expect(same).toContainText('Seen 2 times');
});

test('only the admin finds and sees the approvals', async ({ browser }) => {
  const maker = await person(browser, 'mary', '/review/');
  await expect(maker.getByText('Only the admin can see this page.')).toBeVisible();
  await maker.getByRole('banner').getByRole('button', { name: 'Components', exact: true }).click();
  await expect(maker.getByRole('link', { name: /^Inspirational/ }).first()).toBeVisible();
  await expect(maker.getByRole('link', { name: /^Approvals/ })).toHaveCount(0);
});

test('a like without a login opens the login', async ({ page }) => {
  await page.goto('/inspirational/');
  await page.getByRole('button', { name: 'Like Cue' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
});

test('a file that is no picture is explained', async ({ page }) => {
  await page.goto('/request/');
  await page
    .getByLabel('Picture of the design')
    .setInputFiles({ name: 'fake.png', mimeType: 'image/png', buffer: Buffer.from('hello') });
  await expect(page.getByText(/isn’t a picture we can read/)).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`request and designs read well on a small phone, ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/request/');
    // Fading in or out, its words would be measured half visible.
    await page.getByRole('button', { name: 'Decline' }).click();
    await expect(page.getByRole('button', { name: 'Decline' })).toHaveCount(0);
    for (const path of ['/request/', '/inspirational/']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test('the way to a request is in the header, and X is in header and footer', async ({ page }) => {
  await page.goto('/');
  const header = page.getByRole('banner');
  const [x, github] = await Promise.all(
    [
      header.getByRole('button', { name: 'X', exact: true }),
      header.getByRole('link', { name: /^GitHub/ }),
    ].map(async (place) => place.boundingBox()),
  );
  expect(x && github && x.x < github.x).toBe(true);
  await expect(header.getByRole('button', { name: 'Sounds' })).toHaveCount(0);
  await expect(
    page.getByRole('contentinfo').getByRole('button', { name: 'X', exact: true }),
  ).toBeVisible();
  await header.getByRole('link', { name: 'Request' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Show your design here');
  // Without the sidebar, and in the middle.
  await expect(page.getByRole('navigation', { name: 'Library' })).toHaveCount(0);
  const form = await page.locator('main article').boundingBox();
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  expect(Math.abs((form?.x ?? 0) + (form?.width ?? 0) / 2 - width / 2)).toBeLessThan(1);
});

test('the sale strip is not beside the offers of the library', async ({ page }) => {
  await page.goto('/components/dock/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Sale' })).toHaveCount(0);
});

for (const [month, season] of [
  ['01', 'winter'],
  ['04', 'spring'],
  ['07', 'summer'],
  ['10', 'autumn'],
] as const) {
  test(`strip and light follow the ${season}, and stay readable`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2027-${month}-10T12:00:00`));
    for (const colorScheme of ['light', 'dark'] as const) {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-season', season);
      const strip = page.getByRole('complementary', { name: 'Sale' });
      await expect(strip).toContainText(new RegExp(`Our .*${season}`));
      await expect(strip.getByText(season, { exact: true })).toBeVisible();
      const found = await new AxeBuilder({ page }).include('header').include('h1').analyze();
      expect(found.violations).toEqual([]);
    }
  });
}

test('the sale strip stays closed, and never flashes', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('complementary', { name: 'Sale' });
  await expect(strip).toBeVisible();
  await strip.getByRole('button', { name: 'Close sale message' }).click();
  await expect(strip).toBeHidden();
  // Without React: hidden by the small script in the head alone.
  await page.route('**/*.js', async (route) => route.abort());
  await page.reload();
  await expect(strip).toBeHidden();
  await expect(page.getByRole('banner')).toBeVisible();
});
