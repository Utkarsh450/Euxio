import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const stage = (page: Page) => page.getByRole('region', { name: /, live$/ });
const field = (page: Page) => stage(page).getByRole('textbox', { name: 'Message to the agents' });
const button = (page: Page, name: string | RegExp) => stage(page).getByRole('button', { name });
/** The settings are further down, and using them scrolls the page. */
async function choose(page: Page, name: string) {
  await page.getByRole('radio', { name, exact: true }).check({ force: true });
  await stage(page).evaluate((it) => it.scrollIntoView({ block: 'center' }));
}
const file = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('hello') });

async function open(page: Page) {
  await page.goto('/components/agent-composer/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(field(page)).toBeVisible();
}

test('the keyboard alone mentions, undoes and sends', async ({ page }) => {
  await open(page);
  await choose(page, 'Empty');
  await field(page).focus();
  await page.keyboard.type('Ask @rev');
  await expect(stage(page).getByRole('option')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(field(page)).toHaveValue('Ask @Reviewer ');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(field(page)).not.toHaveValue('Ask @Reviewer ');
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(field(page)).toHaveValue('Ask @Reviewer ');
  await page.keyboard.type('to look');
  await page.keyboard.press('Enter');
  await expect(field(page)).toHaveValue('');
  await expect(button(page, 'Stop')).toBeVisible();
  await expect(stage(page).getByText('Done. Have a look.')).toBeVisible();
  await expect(field(page)).toBeFocused();
});

test('a lost message comes back, and a double click does not stop the second try', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const before = await field(page).inputValue();
  await button(page, 'Send').click();
  await expect(stage(page).getByText(/^No connection\. Your message/)).toBeVisible();
  await expect(field(page)).toHaveValue(before);
  await expect(button(page, /^Remove/)).toHaveCount(2);
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  await button(page, 'Send').dblclick();
  await expect(stage(page).getByText('Done. Have a look.')).toBeVisible();
  await button(page, 'Send').waitFor();
  await field(page).fill('Once more');
  await button(page, 'Send').click();
  await button(page, 'Stop').click();
  await expect(stage(page).getByText('Stopped.')).toBeVisible();
});

test('a file fails halfway, and a retry adds it', async ({ page }) => {
  await open(page);
  await choose(page, 'Empty');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await stage(page)
    .locator('input[type="file"]')
    .setInputFiles([file('one.txt'), file('two.txt')]);
  await expect(stage(page).getByText('Connection lost', { exact: true })).toHaveCount(2);
  await expect(button(page, 'Send')).toHaveAttribute('aria-disabled', 'true');
  await button(page, 'Retry one.txt').click();
  await button(page, 'Remove two.txt').click();
  await expect(stage(page).getByText('5 B')).toBeVisible();
  await expect(button(page, 'Send')).toHaveAttribute('aria-disabled', 'false');
});

test('the colors lie exactly behind the mentions, also in long text', async ({ page }) => {
  await open(page);
  for (const name of ['Draft', 'Long']) {
    await choose(page, name);
    const same = await field(page).evaluate((area) => {
      const mirror = area.previousElementSibling;
      if (!mirror || !(area instanceof HTMLTextAreaElement)) throw new Error('No copy');
      const [one, two] = [getComputedStyle(area), getComputedStyle(mirror)];
      return {
        height: Math.abs(area.scrollHeight - mirror.clientHeight),
        width: area.clientWidth - mirror.clientWidth,
        font: one.font === two.font && one.letterSpacing === two.letterSpacing,
        padding: one.padding === two.padding,
      };
    });
    expect(same).toEqual({ height: 0, width: 0, font: true, padding: true });
  }
});

test('a list of 65 scrolls with the keys, and stays on the screen', async ({ page }) => {
  await open(page);
  await choose(page, 'Long');
  await field(page).press('ControlOrMeta+a');
  await page.keyboard.type('@');
  const options = stage(page).getByRole('option');
  await expect(options).toHaveCount(65);
  await page.keyboard.press('ArrowUp');
  await expect(options.last()).toBeInViewport();
  await expect(options.last()).toHaveAttribute('aria-selected', 'true');
  // The list lies above or below the text, never on it.
  const [menu, text] = await Promise.all([
    stage(page).getByRole('listbox').boundingBox(),
    field(page).boundingBox(),
  ]);
  if (!menu || !text) throw new Error('No list');
  expect(menu.y + menu.height <= text.y || menu.y >= text.y + text.height).toBe(true);
  await page.keyboard.press('Enter');
  await expect(field(page)).toHaveValue('@page-60.md ');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long text and 24 files fit a phone in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (const name of ['Draft', 'Long']) {
      await choose(page, name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      const fits = await field(page).evaluate((area) => {
        const card = area.closest('form')?.getBoundingClientRect();
        const around = area.closest('[data-soft]')?.getBoundingClientRect();
        return card && around && card.top >= around.top && card.bottom <= around.bottom;
      });
      expect(fits).toBe(true);
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
    }
    await stage(page)
      .locator('input[type="file"]')
      .setInputFiles([file('newest.txt')]);
    await expect(stage(page).getByText('newest.txt')).toBeInViewport();
    await field(page).press('ControlOrMeta+a');
    await page.keyboard.type('@');
    await expect(stage(page).getByRole('option').first()).toBeInViewport();
    expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  });
}
