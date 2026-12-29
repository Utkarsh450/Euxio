import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const server = 'http://localhost:4110';
const browsers = {
  laptop:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/143.0 Safari/537.36',
  phone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1',
  work: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36 Edg/143.0',
};

/** Logs in as someone other than Ada, because all the other tests use her account at the same time. */
async function login(page: Page, person: string) {
  const start = await page.request.get(`${server}/auth/google?returnTo=/devices/`, {
    maxRedirects: 0,
  });
  const back = new URL(start.headers()['location'] ?? '');
  back.searchParams.set('code', person);
  await page.goto(back.href);
  await expect(page.getByRole('list', { name: 'Your devices' })).toBeVisible();
}

async function device(browser: Browser, userAgent: string, person: string) {
  const context = await browser.newContext({ userAgent });
  const page = await context.newPage();
  await login(page, person);
  return page;
}

const rows = (page: Page) => page.getByRole('list', { name: 'Your devices' }).getByRole('listitem');
const account = (page: Page) => page.getByRole('button', { name: /^Account of/ });

test('three devices stay logged in together, until one is logged out from afar', async ({
  browser,
}) => {
  const laptop = await device(browser, browsers.laptop, 'grace');
  const phone = await device(browser, browsers.phone, 'grace');
  const work = await device(browser, browsers.work, 'grace');

  // The later logins ended none of the earlier ones.
  await Promise.all([laptop, phone, work].map(async (page) => page.reload()));
  for (const page of [laptop, phone, work]) {
    await expect(account(page)).toBeVisible();
    await expect(rows(page)).toHaveCount(3);
  }
  await expect(rows(phone).filter({ hasText: 'This device' })).toContainText('Safari on iPhone');

  await laptop.getByRole('button', { name: 'Log out Safari on iPhone' }).click();
  await expect(laptop.getByText('Safari on iPhone is logged out.')).toBeVisible();
  await expect(rows(laptop)).toHaveCount(2);
  await phone.reload();
  await expect(phone.getByRole('banner').getByRole('link', { name: 'Login' })).toBeVisible();
  await work.reload();
  await expect(account(work)).toBeVisible();

  await laptop.getByRole('button', { name: 'Log out all other devices' }).click();
  await expect(rows(laptop)).toHaveCount(1);
  await work.reload();
  await expect(work.getByRole('banner').getByRole('link', { name: 'Login' })).toBeVisible();
  await laptop.reload();
  await expect(account(laptop)).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the devices are accessible and fit a small phone in ${colorScheme}`, async ({
    browser,
    page,
  }) => {
    const person = `small-${colorScheme}`;
    await device(browser, browsers.phone, person);
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 700 });
    await login(page, person);
    await expect(rows(page)).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  });
}
