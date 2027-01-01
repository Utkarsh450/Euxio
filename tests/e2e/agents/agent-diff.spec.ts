import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { showTheme } from '../show-theme';

const card = (page: Page) =>
  page
    .getByRole('region', { name: /, live$/ })
    .getByRole('region')
    .first();
const button = (page: Page, name: string | RegExp) => card(page).getByRole('button', { name });
const list = (page: Page) => card(page).getByRole('list', { name: 'Files' });
/** The settings are further down, and using them scrolls the page. */
const show = (page: Page) => list(page).evaluate((it) => it.scrollIntoView({ block: 'center' }));
const choose = (page: Page, name: string) =>
  page.getByRole('radio', { name, exact: true }).check({ force: true });

async function open(page: Page) {
  await page.goto('/components/agent-diff/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(card(page).getByText('Needs you', { exact: true })).toBeVisible();
}

test('the keyboard alone goes from file to file', async ({ page }) => {
  await open(page);
  await expect(card(page).getByText('Start for free')).toBeVisible();
  await button(page, 'Approve plan-card.tsx').press('Enter');
  await expect(button(page, 'Undo for plan-card.tsx')).toBeVisible();
  await expect(button(page, /^plans.ts/)).toHaveAttribute('aria-expanded', 'true');
  await show(page);
  await expect(card(page).getByText("name: 'Team'")).toBeInViewport();
  await expect(card(page).getByText('Start for free')).not.toBeInViewport();
  // The focus stayed at the file, so Tab goes on from there.
  for (let step = 0; step < 3; step += 1) await page.keyboard.press('Tab');
  await expect(button(page, /^plans.ts/)).toBeFocused();
  await button(page, 'Reject the rest').press('Enter');
  await expect(card(page).getByText('1 approved, 3 rejected').first()).toBeVisible();
});

test('half of the answers get lost, and a second try saves them', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await button(page, 'Approve all').click();
  await show(page);
  await expect(card(page).getByText('Not saved. Please try again.', { exact: true })).toHaveCount(
    2,
  );
  await expect(card(page).getByText('2 of 4 reviewed')).toBeVisible();
  await expect(
    card(page).getByText('Not saved. Please try again.', { exact: true }).first(),
  ).toBeInViewport();
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  await button(page, 'Approve the rest').click();
  await expect(card(page).getByText('Approved', { exact: true })).toHaveCount(5);
});

test('60 files scroll inside, and quick answers all arrive', async ({ page }) => {
  await open(page);
  await choose(page, '60');
  await expect(card(page).getByText('60 files changed')).toBeVisible();
  expect(await list(page).evaluate((it) => it.scrollHeight > it.clientHeight)).toBe(true);
  for (let file = 1; file <= 8; file += 1) await button(page, `Approve page-${file}.md`).click();
  await expect(card(page).getByText('8 of 60 reviewed')).toBeVisible();
  await expect(button(page, /^page-9.md/)).toHaveAttribute('aria-expanded', 'true');
  await button(page, 'Approve the rest').click();
  await expect(button(page, /^Approve/)).toHaveCount(0);
});

test('a long file keeps its name in sight, and stays there when it folds', async ({ page }) => {
  await open(page);
  await choose(page, 'Long');
  const texts = button(page, /^en.json/);
  await texts.click();
  await button(page, 'Show all 2,400 lines').click();
  await show(page);
  await list(page).evaluate((it) => it.scrollTo({ top: 20_000 }));
  await expect(texts).toBeInViewport();
  const top = async () => (await texts.boundingBox())?.y ?? 0;
  const before = await top();
  await button(page, 'Approve en.json').click();
  await expect(texts).toHaveAttribute('aria-expanded', 'false');
  await page.waitForTimeout(600);
  await expect(texts).toBeInViewport();
  const listTop = (await list(page).boundingBox())?.y ?? 0;
  expect(await top()).toBeGreaterThanOrEqual(listTop - 1);
  expect(before).toBeGreaterThanOrEqual(listTop - 1);
});

test(
  'a file opens and closes without a jump, also when you change your mind',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page);
    const seen = await button(page, /^plan-card.tsx/).evaluate(async (toggle) => {
      const row = toggle.closest('li');
      if (!row || !(toggle instanceof HTMLElement)) throw new Error('No file');
      const frames: { time: number; height: number }[] = [];
      let looks = true;
      const look = (time: number) => {
        frames.push({ time, height: row.getBoundingClientRect().height });
        if (looks) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      for (let click = 0; click < 6; click += 1) {
        toggle.click();
        await new Promise((done) => {
          setTimeout(done, 110);
        });
      }
      await new Promise((done) => {
        setTimeout(done, 700);
      });
      looks = false;
      return frames;
    });
    expect(seen.at(-1)?.height).toBeCloseTo(seen[0]?.height ?? 0, 0);
    expect(new Set(seen.map(({ height }) => Math.round(height))).size).toBeGreaterThan(8);
    // Pixels in a sixtieth of a second, so a frame that a busy computer left out is no jump.
    const steps = seen.slice(1).map(({ time, height }, at) => {
      const before = seen[at] ?? { time, height };
      return Math.abs(height - before.height) / Math.max(1, (time - before.time) / (1000 / 60));
    });
    expect(Math.max(...steps)).toBeLessThan(70);
  },
);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long paths and lines fit a phone in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (const name of ['Usual', 'Long']) {
      await choose(page, name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      expect(await list(page).evaluate((it) => it.scrollWidth <= it.clientWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
    }
    await choose(page, 'None');
    await expect(card(page).getByText('No files changed.')).toBeVisible();
  });
}
