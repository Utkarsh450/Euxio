import { expect, type Browser } from '@playwright/test';

export const server = 'http://localhost:4110';

/** Someone with a browser of their own, already logged in. */
export async function person(browser: Browser, name: string, path: string) {
  const page = await (await browser.newContext()).newPage();
  const start = await page.request.get(`${server}/auth/google?returnTo=${path}`, {
    maxRedirects: 0,
  });
  const back = new URL(start.headers()['location'] ?? '');
  back.searchParams.set('code', name);
  await page.goto(back.href);
  await expect(page.getByRole('button', { name: `Account of ${name}` })).toBeVisible();
  return page;
}
