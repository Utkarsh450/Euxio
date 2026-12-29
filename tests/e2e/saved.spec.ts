import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { logIn } from './log-in';

// Everyone is Ada here, so these tests share one list.
test.describe.configure({ mode: 'serial' });

const list = (page: Page) => page.getByRole('list', { name: 'Saved components' });
const save = (page: Page, name: string) =>
  page
    .getByRole('main')
    .getByRole('button', { name: `Save ${name}`, exact: true })
    .first();

/** A device of its own: nothing is shared but the account. */
async function device(browser: Browser) {
  const context = await browser.newContext();
  return context.newPage();
}

async function login(page: Page) {
  await page.goto('/saved/');
  await logIn(page);
  await expect(page.getByText('Kept in your account')).toBeVisible();
}

test('what you save follows you to another device, and so does removing it', async ({
  browser,
}) => {
  const [laptop, phone] = await Promise.all([device(browser), device(browser)]);
  // Saved before the login, so it has to join the account.
  await laptop.goto('/components/dock/');
  await save(laptop, 'Dock').click();
  await login(laptop);
  await expect(list(laptop).getByRole('link')).toHaveCount(1);

  await login(phone);
  await expect(list(phone).getByRole('link', { name: 'Dock' })).toBeVisible();
  const sent = phone.waitForResponse((response) => response.url().endsWith('/saved'));
  await save(phone, 'Dock').click();
  expect((await sent).status()).toBe(200);
  await expect(list(phone)).toHaveCount(0);

  await laptop.reload();
  await expect(laptop.getByText('Kept in your account')).toBeVisible();
  await expect(list(laptop)).toHaveCount(0);
});

test('changes wait while the server is away, and logging out empties the browser', async ({
  page,
}) => {
  await login(page);
  await page.route('http://localhost:4110/saved', async (route) => route.abort());
  await page.goto('/components/dock/');
  await save(page, 'Dock').click();
  await page.goto('/saved/');
  await expect(page.getByText('only in this browser')).toBeVisible();
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);

  await page.unroute('http://localhost:4110/saved');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByText('Kept in your account')).toBeVisible();
  await expect(list(page).getByRole('link', { name: 'Dock' })).toBeVisible();

  await page.getByRole('button', { name: 'Account of Ada Lovelace' }).click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('link', { name: 'Log in' })).toBeVisible();

  // It was only taken off this browser. The account still has it.
  await login(page);
  await expect(list(page).getByRole('link', { name: 'Dock' })).toBeVisible();
});
