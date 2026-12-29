import { expect, test } from '@playwright/test';

test('the icons on top of the sidebar keep their places', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/dock/');
  const list = page.getByRole('navigation', { name: 'Library' });
  const icons = list.locator('a[title]');
  await expect(icons).toHaveCount(5);
  const places = () =>
    icons.evaluateAll((all) =>
      all.map((one) => {
        const { x, y } = one.getBoundingClientRect();
        return [Math.round(x), Math.round(y)];
      }),
    );
  const before = await places();
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  expect(await places()).toEqual(before);
  await icons.nth(2).click();
  await expect(icons.nth(2)).toHaveAttribute('aria-current', /.+/);
  expect((await places()).map(([x]) => x)).toEqual(before.map(([x]) => x));
});
