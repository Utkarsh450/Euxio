import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '../test';
import { showTheme } from '../show-theme';
import { logIn } from '../log-in';

test('people log in, stay logged in, and log out again', async ({ page, context }) => {
  await page.goto('/saved/?from=test');
  await logIn(page);
  const account = page.getByRole('button', { name: 'Account of Ada Lovelace' });
  await expect(account).toBeVisible();
  // The page never went away, so the dialog is gone and the address is the same.
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/\/saved\/?\?from=test$/);
  // The sidebar knows it too.
  await expect(page.getByRole('link', { name: 'Login' })).toHaveCount(0);
  const cookie = (await context.cookies()).find(({ name }) => name === 'library_session');
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax' });

  await page.reload();
  await account.click();
  await expect(page.getByText('Ada@example.com')).toBeVisible();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Login' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Login' })).toBeVisible();
  expect((await context.cookies()).map(({ name }) => name)).not.toContain('library_session');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the account menu fits a small phone and is accessible in ${colorScheme}`, async ({
    page,
  }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    await logIn(page);
    const account = page.getByRole('button', { name: 'Account of Ada Lovelace' });
    await account.click();
    await expect(page.getByRole('button', { name: 'Log out' })).toBeInViewport({ ratio: 0.99 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect((await new AxeBuilder({ page }).include('header').analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(account).toBeFocused();
  });
}

test('says so when the server is away, and stays on the page', async ({ page }) => {
  await page.route('http://localhost:4110/**', async (route) => route.abort());
  await page.goto('/pricing/');
  await page.getByRole('link', { name: 'Login' }).click();
  await expect(page.getByRole('dialog')).toContainText('isn’t reachable');
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page).toHaveURL(/\/pricing\/$/);
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [320, 1280]) {
    test(`the login is in the middle of the screen at ${width}px in ${colorScheme}`, async ({
      page,
    }) => {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      const login = page.getByRole('banner').getByRole('link', { name: 'Login' });
      await login.click();
      const dialog = page.getByRole('dialog', { name: 'Log in to Euxio' });
      await expect(dialog).toBeInViewport({ ratio: 0.99 });
      const box = await dialog.boundingBox();
      expect(Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - width / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs((box?.y ?? 0) + (box?.height ?? 0) / 2 - 350)).toBeLessThanOrEqual(1);
      const { violations } = await new AxeBuilder({ page }).include('dialog[open]').analyze();
      expect(violations).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(login).toBeFocused();
    });
  }
}

test('the login is gone at once, also when the server is slow', async ({ page }) => {
  const server: { answer?: () => void } = {};
  const told = new Promise<void>((resolve) => {
    server.answer = resolve;
  });
  await page.route('http://localhost:4110/auth/me', async (route) => {
    await told;
    await route.continue();
  });
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Login' }).click();
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const account = page.getByRole('button', { name: 'Account of Ada Lovelace' });
  await expect(account).toHaveCount(0);
  server.answer?.();
  await expect(account).toBeVisible();
});

test('closing the small window changes nothing', async ({ page }) => {
  // The small window is a page of its own, so the whole browser has to be stopped from logging in.
  await page.context().route('http://localhost:4110/auth/google**', async (route) => route.abort());
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Login' }).click();
  const opening = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await (await opening).close();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: /Google/ })).toBeEnabled();
});

test('visitors who never logged in cause no request to the server', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes(':4110')) asked.push(request.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(asked).toEqual([]);
});
