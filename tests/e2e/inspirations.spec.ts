import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { person, server } from './person';
import { showTheme } from './show-theme';

/** Logs in as someone other than Ada, whose account the other tests use at the same time. */
async function fill(page: Page, title: string) {
  await page.getByLabel('Picture or video of the design').setInputFiles('public/art/flower.webp');
  await expect(page.getByAltText('What you chose')).toBeVisible();
  await page.getByLabel('Name', { exact: true }).fill(title);
  await page.getByLabel('Your name or studio').fill('Kat Studio');
  await page.getByLabel('Social link (optional)').fill('social.design/@kat');
  await page.getByRole('checkbox', { name: /^I made this/ }).check();
}

test('a request goes from the form, over the review, to the home page', async ({ browser, page }, {
  repeatEachIndex,
  retry,
}) => {
  // The server takes each address only once.
  const lamp = `Night lamp ${repeatEachIndex}${retry}`;
  const maker = await person(browser, 'katherine', '/request/');
  await fill(maker, lamp);
  await maker.getByRole('button', { name: 'Send request' }).click();
  await expect(maker.getByText(/^Thank you/)).toBeVisible();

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
  const slug = (await picture.getAttribute('src'))?.split('/').at(-2);
  await admin.getByRole('button', { name: `Approve ${lamp}` }).click();
  await expect(admin.getByText(`${lamp} is now under Inspirational.`)).toBeVisible();

  // A link can lead others straight to it.
  await page.goto(`/inspirational/?design=${slug}`);
  const shared = page.getByRole('region', { name: 'Shared with you' });
  await expect(shared.getByText(lamp, { exact: true })).toBeVisible();

  await page.goto('/?show=inspirational');
  const card = page.locator('#showcase').getByRole('listitem').filter({ hasText: lamp });
  await expect(card).toContainText('By Kat Studio');
  await expect(card.getByRole('link', { name: `${lamp}: Visit their site` })).toHaveAttribute(
    'href',
    'https://social.design/@kat',
  );
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      card
        .locator('img')
        .first()
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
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
  // The like made the kept list fresh, so the views are up to date too. Other tests may look as well.
  await expect(same).toContainText(/Seen [2-9] times/);
});

test('the admin changes a design on its card, and deletes it for everyone', async ({ browser }, {
  repeatEachIndex,
  retry,
}) => {
  const name = `Paper boat ${repeatEachIndex}${retry}`;
  const maker = await person(browser, 'hedy', '/request/');
  await fill(maker, name);
  await maker.getByRole('button', { name: 'Send request' }).click();
  await expect(maker.getByText(/^Thank you/)).toBeVisible();
  const admin = await person(browser, 'admin', '/review/');
  await admin.getByRole('button', { name: `Approve ${name}` }).click();
  await expect(admin.getByText(`${name} is now under Inspirational.`)).toBeVisible();

  await maker.goto('/inspirational/');
  await expect(maker.getByRole('listitem').filter({ hasText: name })).toBeVisible();
  await expect(maker.getByRole('button', { name: /^Edit/ })).toHaveCount(0);

  await admin.goto('/inspirational/');
  await admin.getByRole('button', { name: `Edit ${name}` }).click();
  const dialog = admin.getByRole('dialog', { name: 'Edit design' });
  await expect(dialog).toBeVisible();
  expect(
    (await new AxeBuilder({ page: admin }).include('dialog[open]').analyze()).violations,
  ).toEqual([]);
  await dialog.getByLabel('Name', { exact: true }).fill(`${name} sails`);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toHaveCount(0);
  await maker.reload();
  const changed = maker.getByRole('listitem').filter({ hasText: `${name} sails` });
  await expect(changed).toBeVisible();

  await admin.getByRole('button', { name: `Edit ${name} sails` }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(dialog).toHaveCount(0);
  await maker.reload();
  await expect(maker.getByRole('button', { name: 'Like Cue' })).toBeVisible();
  await expect(changed).toHaveCount(0);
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
    .getByLabel('Picture or video of the design')
    .setInputFiles({ name: 'fake.png', mimeType: 'image/png', buffer: Buffer.from('hello') });
  await expect(page.getByText(/isn’t a picture we can read/)).toBeVisible();
});

test('a video goes from the form to its card, without what was noted in it', async ({ browser }, {
  repeatEachIndex,
  retry,
}) => {
  const name = `Moving clock ${repeatEachIndex}${retry}`;
  const maker = await person(browser, 'dorothy', '/request/');
  await fill(maker, name);
  const chosen = maker.getByLabel('Picture or video of the design');
  await chosen.setInputFiles('tests/e2e/files/long.mp4');
  await expect(maker.getByText('Use a video of up to 30 seconds.')).toBeVisible();
  await chosen.setInputFiles('tests/e2e/files/clock.mp4');
  await expect(maker.getByText('Looks good')).toBeVisible();
  const sending = maker.waitForRequest(
    (asked) => asked.method() === 'POST' && asked.url().endsWith('/requests'),
  );
  await maker.getByRole('button', { name: 'Send request' }).click();
  const [, sent = ''] =
    /"video":\{"type":"video\/mp4","data":"([^"]+)"/.exec((await sending).postData() ?? '') ?? [];
  const bytes = Buffer.from(sent, 'base64');
  expect(bytes.length).toBeGreaterThan(1000);
  expect(readFileSync('tests/e2e/files/clock.mp4').includes('Secret title')).toBe(true);
  expect(bytes.includes('Secret title')).toBe(false);
  await expect(maker.getByText(/^Thank you/)).toBeVisible();

  const admin = await person(browser, 'admin', '/review/');
  await expect(admin.getByLabel(`Sent for ${name}`)).toBeVisible();
  await admin.getByRole('button', { name: `Approve ${name}` }).click();
  await expect(admin.getByText(`${name} is now under Inspirational.`)).toBeVisible();

  await maker.goto('/inspirational/');
  const card = maker.getByRole('listitem').filter({ hasText: name });
  await expect(card.locator('video')).toHaveCount(0);
  await card.getByRole('button', { name: `Play the video of ${name}` }).focus();
  await maker.keyboard.press('Enter');
  await expect
    .poll(() => card.locator('video').evaluate((video: HTMLVideoElement) => video.currentTime))
    .toBeGreaterThan(0.2);
  await maker.keyboard.press('Enter');
  await expect(card.locator('video')).toHaveCount(0);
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
