import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { showTheme } from '../show-theme';

const stage = (page: Page) => page.getByRole('region', { name: /, live$/ });
const rows = (page: Page) => stage(page).getByRole('list').getByRole('listitem');
const button = (page: Page, name: string | RegExp) => stage(page).getByRole('button', { name });

/** The settings are further down, and using them scrolls the page. */
async function choose(page: Page, name: string) {
  await page.getByRole('radio', { name, exact: true }).check({ force: true });
  await stage(page).evaluate((it) => it.scrollIntoView({ block: 'center' }));
}

async function open(page: Page) {
  await page.goto('/components/agent-fleet/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(rows(page)).toHaveCount(5);
}

test('the keyboard finds who waits, answers, and the list goes on', async ({ page }) => {
  await open(page);
  await expect(rows(page).first()).toContainText('Needs you');
  await button(page, /^Builder/).focus();
  await page.keyboard.press('Home');
  await expect(button(page, /^Writer/)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page, /^Writer/)).toHaveAttribute('aria-current', 'true');
  await button(page, 'Yes').press('Enter');
  await expect(stage(page).getByText('All agents are done')).toBeAttached({ timeout: 30_000 });
});

test('a failed agent moves up, but not under the pointer, and a retry works', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await stage(page).evaluate((it) => it.scrollIntoView({ block: 'center' }));
  const place = () =>
    rows(page).evaluateAll((all) => all.findIndex((row) => row.textContent?.includes('Tester')));
  await button(page, /^Builder/).hover();
  const held = await place();
  await expect(button(page, 'Retry Tester')).toBeVisible({ timeout: 15_000 });
  expect(await place()).toBe(held);
  await page.mouse.move(2, 2);
  await expect.poll(place).toBe(1);
  await button(page, 'Retry Tester').click();
  await expect(button(page, /^Tester/)).toContainText('Running');
});

test('rows glide to their new places', { tag: '@graphics' }, async ({ page }) => {
  await open(page);
  await button(page, 'Stop Writer').focus();
  const seen = await rows(page)
    .filter({ hasText: 'Writer' })
    .evaluate(async (row) => {
      const frames: { time: number; top: number }[] = [];
      let looks = true;
      const look = (time: number) => {
        frames.push({ time, top: row.getBoundingClientRect().top });
        if (looks) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      row.querySelector<HTMLElement>('[aria-label="Stop Writer"]')?.click();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      await new Promise((done) => {
        setTimeout(done, 900);
      });
      looks = false;
      return frames;
    });
  expect(Math.abs((seen.at(-1)?.top ?? 0) - (seen[0]?.top ?? 0))).toBeGreaterThan(80);
  expect(new Set(seen.map(({ top }) => Math.round(top))).size).toBeGreaterThan(6);
  // Pixels in a sixtieth of a second, so a frame that a busy computer left out is no jump.
  const steps = seen.slice(1).map(({ time, top }, at) => {
    const before = seen[at] ?? { time, top };
    return Math.abs(top - before.top) / Math.max(1, (time - before.time) / (1000 / 60));
  });
  expect(Math.max(...steps)).toBeLessThan(60);
});

test(
  '60 agents stay smooth, and the keys reach the last one',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page);
    await choose(page, '60');
    await expect(rows(page)).toHaveCount(60);
    await expect(rows(page).filter({ hasText: 'Done' }).first()).toBeAttached();
    const slow = await page.evaluate(async () => {
      const gaps: number[] = [];
      let last = performance.now();
      for (let at = 0; at < 120; at += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one frame after the other
        const now = await new Promise<number>((done) => {
          requestAnimationFrame(done);
        });
        gaps.push(now - last);
        last = now;
      }
      return gaps.toSorted((one, other) => one - other)[60] ?? 0;
    });
    expect(slow).toBeLessThan(34);
    await rows(page).first().getByRole('button').first().focus();
    await page.keyboard.press('End');
    await expect(rows(page).last().getByRole('button').first()).toBeFocused();
    await expect(rows(page).last()).toBeInViewport();
  },
);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long names, 60 agents and none fit a phone in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    for (const name of ['Usual', 'Long', '60', 'None']) {
      await choose(page, name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
      expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
    }
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every demo stands on the color of the page in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    for (const slug of ['dock', 'agent-task', 'agent-fleet', 'agent-composer']) {
      await page.goto(`/components/${slug}/`);
      await expect(stage(page).locator('[data-soft]')).toHaveCSS(
        'background-color',
        'rgba(0, 0, 0, 0)',
      );
    }
  });
}
