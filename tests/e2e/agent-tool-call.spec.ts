import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const stage = (page: Page) => page.getByRole('region', { name: /, live$/ });
const call = (page: Page, name: string) => stage(page).getByRole('region', { name });

async function open(page: Page) {
  await page.goto('/components/agent-tool-call/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(call(page, 'search_web')).toBeVisible();
}

test('a call fails halfway, the row waits, and a retry finishes it', async ({ page }) => {
  await open(page);
  const fails = page.getByRole('checkbox', { name: 'Make it fail' });
  await fails.check();
  const read = call(page, 'read_page');
  await expect(read.getByText(/^acme\.example did not answer/)).toBeVisible();
  await expect(call(page, 'write_table').getByText('Queued', { exact: true })).toBeVisible();
  await fails.uncheck();
  await read.getByRole('button', { name: 'Retry read_page' }).press('Enter');
  await expect(read.getByRole('button', { name: /^read_page/ })).toBeFocused();
  await expect(read.getByText('Try 2')).toBeVisible();
  await expect(call(page, 'write_table').getByText('Done', { exact: true })).toBeVisible({
    timeout: 15_000,
  });
});

test(
  'it opens and closes without a jump, also when you change your mind',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page);
    // All done: the calls fold into one line, and open again from there.
    const summary = stage(page).getByRole('button', { name: /^Used 3 tools/ });
    await expect(summary).toHaveAttribute('aria-expanded', 'false', { timeout: 15_000 });
    await summary.click();
    await page.waitForTimeout(700);
    const seen = await call(page, 'search_web').evaluate(async (section) => {
      const frames: { time: number; height: number }[] = [];
      let looks = true;
      const look = (time: number) => {
        frames.push({ time, height: section.getBoundingClientRect().height });
        if (looks) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      for (let click = 0; click < 6; click += 1) {
        section.querySelector('button')?.click();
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

test('60 fast calls all finish', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: '60 calls' }).check({ force: true });
  const summary = stage(page).getByRole('button', { name: /^Used read_file 60 times/ });
  await expect(summary).toBeVisible({ timeout: 25_000 });
  await summary.click();
  await expect(stage(page).getByText('Done', { exact: true })).toHaveCount(60);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`long text fits a phone in ${colorScheme}`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.getByRole('checkbox', { name: 'Make it fail' }).check();
    await page.getByRole('radio', { name: 'Long text' }).check({ force: true });
    await expect(stage(page).getByText(/^The search stopped at document/)).toBeVisible();
    await stage(page)
      .getByRole('button', { name: /^company_knowledge_base/ })
      .click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const wide = await stage(page).evaluate((element) =>
      [...element.querySelectorAll('section span, section dd, section p')]
        .filter(
          (it) => it.scrollWidth > it.clientWidth + 1 && getComputedStyle(it).display === 'block',
        )
        .filter((it) => !it.classList.contains('sr-only'))
        .map((it) => it.textContent),
    );
    expect(wide).toEqual([]);
    expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  });
}
