import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const card = (page: Page) => page.getByRole('region', { name: 'Pricing page' });
const toggle = (page: Page) => card(page).getByRole('button', { name: /^Pricing page,/ });

async function open(page: Page) {
  await page.goto('/components/agent-task/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(card(page)).toBeVisible();
}

/** Clicks the first line after each pause, and notes the height and the runtime's place all the time. */
const record = (page: Page, pauses: number[]) =>
  toggle(page).evaluate(async (button, waits) => {
    const section = button.closest('section');
    const body = section?.querySelector<HTMLElement>('[data-body]');
    if (!section || !body || !(button instanceof HTMLElement)) throw new Error('No card');
    const frames: { at: number; height: number; clock: number }[] = [];
    let running = true;
    const look = () => {
      const clock = body.querySelectorAll('dd')[1]?.getBoundingClientRect().top ?? 0;
      const top = section.getBoundingClientRect().top;
      frames.push({ at: performance.now(), height: body.offsetHeight, clock: clock - top });
      if (running) requestAnimationFrame(look);
    };
    look();
    for (const wait of waits) {
      button.click();
      await new Promise((done) => {
        setTimeout(done, wait);
      });
    }
    running = false;
    return frames;
  }, pauses);

test('it folds and unfolds without a jump, also when you change your mind', async ({ page }) => {
  await open(page);
  const start = (await record(page, []))[0]?.height ?? 0;
  const frames = await record(page, [120, 120, 700, 1400]);
  expect(frames.at(-1)?.height).toBe(start);
  expect(Math.min(...frames.map(({ height }) => height))).toBeLessThan(60);
  const speeds = frames.slice(1).flatMap((frame, index) => {
    const before = frames[index];
    if (!before) return [];
    const time = Math.max(16, frame.at - before.at);
    return [
      Math.abs(frame.height - before.height) / time,
      Math.abs(frame.clock - before.clock) / time,
    ];
  });
  // The whole way is about 200 pixels. A jump would cover it in one frame.
  expect(Math.max(...speeds)).toBeLessThan(4);
});

test('a failed step says why, and a retry finishes the work on a new branch', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await expect(card(page).getByText('Build the page: 2 type errors')).toBeVisible({
    timeout: 25_000,
  });
  await expect(card(page).locator('[data-link="branch"]')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  await card(page).getByRole('button', { name: 'Retry Build the page' }).click();
  await expect(card(page).locator('[data-link="branch"]')).toHaveCount(2);
  await card(page).getByRole('button', { name: 'Actions for Pricing page' }).click();
  await page.getByRole('menuitem', { name: 'Skip to the end' }).click();
  await expect(toggle(page)).toHaveAccessibleName('Pricing page, 100% done');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`it fits a small phone in ${colorScheme}, and nothing covers its menu`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await toggle(page).evaluate((it) => it.scrollWidth <= it.clientWidth)).toBe(true);
    await card(page).getByRole('button', { name: 'Actions for Pricing page' }).click();
    for (const item of await page.getByRole('menuitem').all()) {
      const free = await item.evaluate((it) => {
        const { right, top, height } = it.getBoundingClientRect();
        return document.elementFromPoint(right - 8, top + height / 2) === it;
      });
      expect(free).toBe(true);
    }
    expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  });
}
