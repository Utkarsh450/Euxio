import { expect, type Page } from '@playwright/test';

/** Logs in as Ada through the dialog: in a small window, or on the whole page of a phone. */
export async function logIn(page: Page) {
  await page.getByRole('banner').getByRole('link', { name: 'Login' }).click();
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('button', { name: 'Account of Ada Lovelace' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // The small window closed itself.
  await expect.poll(() => page.context().pages().length).toBe(1);
}
