import { AxeBuilder } from '@axe-core/playwright';
import { LIVE } from '../open-card';
import { showTheme } from '../show-theme';
import { expect, test, type Page } from '../test';

const slugs = ['seesaw-switch', 'dial-menu', 'route-card'] as const;
const stage = (page: Page) => page.locator(LIVE);

async function open(page: Page, slug: (typeof slugs)[number]) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

for (const [width, theme] of [
  [320, 'light'],
  [1280, 'dark'],
] as const) {
  test(`all three fit and are accessible at ${width}px in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await showTheme(page, theme);
    await page.setViewportSize({ width, height: 800 });
    for (const slug of slugs) {
      if (slug === slugs[0]) await open(page, slug);
      else await page.goto(`/components/${slug}/`);
      const first = slug === 'seesaw-switch' ? 'switch' : 'button';
      await expect(stage(page).getByRole(first).first()).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const reader = new AxeBuilder({ page }).include(LIVE);
      await expect.poll(async () => (await reader.analyze()).violations, slug).toEqual([]);
    }
  });
}

test('the seesaw tips, and can be tipped back while the letters fly', async ({ page }) => {
  await open(page, 'seesaw-switch');
  const control = stage(page).getByRole('switch');
  await control.click();
  await expect(control).toBeChecked();
  await control.press(' ');
  await expect(control).not.toBeChecked();
});

test('one end of the seesaw can be pulled down, and a short pull springs back', async ({
  page,
}) => {
  await open(page, 'seesaw-switch');
  const control = stage(page).getByRole('switch');
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  if (!box) throw new Error('There is no switch');
  // The right end is up.
  const [x, y] = [box.x + box.width * 0.75, box.y + box.height * 0.4];
  for (const [down, isOn] of [
    [14, false],
    [90, true],
  ] as const) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + down, { steps: 6 });
    await page.mouse.up();
    await expect(control).toBeChecked({ checked: isOn });
  }
});

test('the dial can be pulled, and a pull does not choose what is below it', async ({ page }) => {
  await open(page, 'dial-menu');
  const dial = stage(page).getByRole('group', { name: 'Layer actions' });
  await dial.scrollIntoViewIfNeeded();
  await dial.hover();
  const box = await dial.boundingBox();
  if (!box) throw new Error('There is no dial');
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const far = box.width * 0.385;
  await page.mouse.move(x + far, y);
  await page.mouse.down();
  // A quarter to the right and slowly, so that it is not flung.
  for (let i = 1; i <= 18; i += 1) {
    const angle = (i / 18) * (Math.PI / 2);
    await page.mouse.move(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
  }
  await page.waitForTimeout(200);
  await page.mouse.move(x, y + far + 1);
  await page.mouse.up();
  await expect(stage(page).getByRole('button', { name: 'Run: Comment' })).toBeVisible();
  await stage(page).getByRole('button', { name: 'Lock', exact: true }).click();
  await stage(page).getByRole('button', { name: 'Run: Lock' }).click();
  await expect(stage(page).getByText('Done').first()).toBeVisible();
});

test('the route card drives on to the next turn', async ({ page }) => {
  await open(page, 'route-card');
  const said = stage(page).getByRole('status');
  await expect(said).toHaveText('Turn right, Mill Lane');
  const whole = stage(page).getByRole('button', { name: 'Show the whole way' });
  await whole.click();
  await expect(whole).toHaveAttribute('aria-pressed', 'true');
  await whole.click();
  await expect(said).toHaveText('Turn left, Station Road', { timeout: 20_000 });
  await stage(page).getByRole('button', { name: 'End' }).click();
  await expect(said).toHaveText('Turn right, Mill Lane');
});
