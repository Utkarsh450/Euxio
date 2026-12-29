import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { showTheme } from './show-theme';
import { biggestStep, boxOf, record } from './record';

/* Color wheel, context menu, rings, streams, questions and weather, on their own pages. */
async function openPage(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('color wheel follows the finger exactly, also when a shade was just chosen', async ({
  page,
}) => {
  await openPage(page, 'color-wheel');
  const wheel = await boxOf(page.locator('[data-wheel]'));
  const handle = page.locator('[data-handle]');
  const [x, y] = [wheel.x + wheel.width / 2, wheel.y + wheel.height / 2];
  const distance = async (toX: number, toY: number) => {
    const box = await boxOf(handle);
    return Math.hypot(box.x + box.width / 2 - toX, box.y + box.height / 2 - toY);
  };
  await page
    .getByRole('button', { name: /^Use #/ })
    .first()
    .click();
  await page.mouse.move(x + 40, y);
  await page.mouse.down();
  for (const [dx, dy] of [
    [30, 40],
    [-50, 20],
    [-20, -60],
  ] as const) {
    await page.mouse.move(x + dx, y + dy, { steps: 4 });
    await page.waitForTimeout(40);
    expect(await distance(x + dx, y + dy)).toBeLessThan(2);
  }
  // Outside the wheel it stays on the rim.
  await page.mouse.move(x + 600, y, { steps: 4 });
  await page.waitForTimeout(40);
  expect(await distance(x + wheel.width / 2, y)).toBeLessThan(2);
  await page.mouse.up();
});

test('context menu grows at the pointer, stays on the screen and opens again quickly', async ({
  page,
}) => {
  await openPage(page, 'context-menu');
  const photo = page.getByRole('button', { name: 'Peak' });
  const box = await boxOf(photo);
  const [x, y] = [box.x + 30, box.y + 40];
  await page.mouse.click(x, y, { button: 'right' });
  const popup = page.locator('[data-popup]');
  await page.waitForTimeout(400);
  const place = await boxOf(popup);
  expect(
    Math.abs(place.x - x) + Math.min(Math.abs(place.y - y), Math.abs(place.y + place.height - y)),
  ).toBeLessThan(3);
  await expect(popup).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  // The submenu opens on hover, and a choice closes everything.
  await page.getByRole('menuitem', { name: 'Move to' }).hover();
  await page.getByRole('menuitem', { name: 'Travel' }).click();
  await expect(page.getByText('Peak: moved to Travel')).toBeVisible();
  await expect(photo).toBeFocused();
  for (let time = 0; time < 5; time += 1) {
    await page.mouse.click(x + time * 9, y, { button: 'right' });
    await page.waitForTimeout(60);
  }
  await expect(popup).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(popup).toHaveCount(0);

  await page.setViewportSize({ width: 375, height: 700 });
  await photo.click({ button: 'right' });
  await page.keyboard.press('m');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400);
  for (const part of [popup, page.locator('[data-submenu]')]) {
    const inside = await boxOf(part);
    expect(inside.x).toBeGreaterThanOrEqual(0);
    expect(inside.x + inside.width).toBeLessThanOrEqual(375);
  }
});

test('activity rings turn from day to day without a jump', async ({ page }) => {
  await openPage(page, 'activity-rings');
  const days = page.getByRole('group', { name: 'Days' }).getByRole('button');
  const recording = await page
    .locator('[data-ring] [data-arc]')
    .first()
    .evaluateHandle((arc) => {
      const samples: number[] = [];
      let on = true;
      const tick = () => {
        samples.push(Number.parseFloat(getComputedStyle(arc).strokeDasharray));
        if (on) requestAnimationFrame(tick);
      };
      tick();
      return {
        stop: () => {
          on = false;
          return samples;
        },
      };
    });
  for (let index = 0; index < 5; index += 1) {
    await days.nth(index).press('Enter');
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(700);
  const samples = await recording.evaluate((it) => it.stop());
  const steps = samples.slice(1).map((value, index) => Math.abs(value - (samples[index] ?? value)));
  // One is the whole ring.
  expect(Math.max(...steps)).toBeLessThan(0.3);
  await expect(days.nth(4)).toHaveAttribute('aria-pressed', 'true');
});

test('sankey chart keeps its size while streams change and are pointed at', async ({ page }) => {
  await openPage(page, 'sankey-chart');
  const chart = page.getByRole('figure').first();
  const samples = await record(chart, 'height', async () => {
    for (const id of ['search', 'social', 'email', 'direct']) {
      await page.locator(`[data-bar="${id}"]`).hover();
      await page.waitForTimeout(60);
    }
  });
  expect(biggestStep(samples)).toBeLessThan(1);
});

test('question cards change height smoothly and reach the end with the keyboard', async ({
  page,
}) => {
  await openPage(page, 'question-cards');
  const window = page.locator('[data-window]');
  await page.locator('label', { hasText: 'mountains' }).click();
  const next = page.getByRole('button', { name: /^(Next|Plan my trip)$/ });
  const samples = await record(window, 'height', async () => {
    await next.press('Enter');
    await page.waitForTimeout(80);
    await page.getByRole('button', { name: 'Back' }).press('Enter');
    await page.waitForTimeout(80);
    await next.press('Enter');
    await page.waitForTimeout(80);
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
  });
  expect(biggestStep(samples)).toBeLessThan(30);
  await expect(page.getByText('How long do you have?', { exact: true })).toBeVisible();
  await page.keyboard.press('2');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Start again' })).toBeVisible();
});

test('weather card moves its point with the pointer and keeps drawing between skies', async ({
  page,
}) => {
  await openPage(page, 'weather-card');
  const slider = page.getByRole('slider', { name: 'Time of day' });
  const box = await boxOf(slider);
  const point = page.locator('[data-point]');
  await page.mouse.move(box.x + box.width * 0.2, box.y + 30);
  await page.mouse.down();
  for (const part of [0.4, 0.9, 0.6]) {
    await page.mouse.move(box.x + box.width * part, box.y + 30, { steps: 5 });
    await page.waitForTimeout(40);
    const at = await boxOf(point);
    // Half an hour is the most it can be away.
    expect(Math.abs(at.x + at.width / 2 - box.x - box.width * part)).toBeLessThan(box.width / 40);
  }
  await page.mouse.up();
  const drawn = () =>
    page.locator('[data-sky] canvas').evaluate((canvas: HTMLCanvasElement) => {
      const pen = canvas.getContext('2d');
      const data = pen?.getImageData(0, 0, canvas.width, canvas.height).data ?? [];
      let count = 0;
      for (let index = 3; index < data.length; index += 4) if ((data[index] ?? 0) > 0) count += 1;
      return count;
    });
  await page.getByRole('button', { name: /^Friday/ }).click();
  await expect.poll(drawn).toBeGreaterThan(200);
  await page.getByRole('button', { name: /^Monday/ }).click();
  // The snow thins out instead of vanishing, and then it is really gone.
  expect(await drawn()).toBeGreaterThan(0);
  await expect.poll(drawn, { timeout: 8000 }).toBe(0);
});

const slugs = [
  'color-wheel',
  'context-menu',
  'activity-rings',
  'sankey-chart',
  'question-cards',
  'weather-card',
];

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the pointer components are readable in ${colorScheme} mode and fit a phone`, async ({
    page,
  }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await openPage(page, 'color-wheel');
    for (const slug of slugs) {
      await page.goto(`/components/${slug}/`);
      if (slug === 'context-menu') {
        await page.getByRole('button', { name: 'Peak' }).click({ button: 'right' });
      }
      if (slug === 'question-cards') await page.locator('label').first().click();
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page })
        .include(slug === 'context-menu' ? '[data-popup]' : 'main')
        .analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(wide, `${slug} is not wider than the phone`).toBeLessThanOrEqual(0);
    }
  });
}
