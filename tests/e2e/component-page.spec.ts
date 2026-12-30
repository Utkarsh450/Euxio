import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from './test';
import { showTheme } from './show-theme';
import { showcaseItems } from '../../src/modules/showcase/showcase.content';

const stage = (page: Page) => page.locator('section[aria-label$=", live"]');
const settings = (page: Page) => page.getByRole('region', { name: 'Customize' });
const nav = (page: Page) => page.getByRole('navigation', { name: 'Library' });

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  return errors;
}

for (const width of [360, 768, 1024, 1280, 1920]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`component page fits and passes axe at ${width}px in ${colorScheme}`, async ({ page }) => {
      await showTheme(page, colorScheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/components/decoding-text/');
      await page.getByRole('button', { name: 'Decline' }).click();
      await expect(stage(page).getByRole('button', { name: 'Next line' })).toBeVisible();
      await expect(page.getByRole('table')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.getByRole('button', { name: 'Code', exact: true }).click();
      await expect(page.getByRole('region', { name: 'decoding-text.component.tsx' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }
}

// In small parts, so they run side by side and a slow machine finishes each one in time.
const parts = 24;
for (let part = 0; part < parts; part += 1) {
  test(`every component runs on its own page, part ${part + 1}`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = watchErrors(page);
    for (const { slug, name } of showcaseItems.filter((_, at) => at % parts === part)) {
      for (const width of [1440, 375]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/components/${slug}/`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
        // The demo has loaded once its settings are there.
        await expect(
          settings(page).locator('[data-settings]').locator('input, select, button, p').first(),
        ).toBeVisible();
        await expect(page.getByRole('table').getByRole('row').nth(1)).toBeVisible();
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        expect({ slug, wide }).toEqual({ slug, wide: width });
      }
      expect({ slug, errors }).toEqual({ slug, errors: [] });
    }
  });
}

test('expanding search finds a page and opens it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/expanding-search/');
  await stage(page).getByRole('button', { name: 'Search pages' }).click();
  await page.keyboard.type('de');
  await stage(page)
    .getByRole('option', { name: /Deploys/ })
    .click();
  await expect(stage(page).getByText('Opened Deploys')).toBeVisible();
});

test('a setting changes the live component', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/expanding-search/');
  await settings(page).getByRole('checkbox').first().check();
  await stage(page).getByRole('button', { name: 'Search pages' }).click();
  await page.keyboard.type('de');
  await expect(stage(page).getByRole('status').filter({ hasText: 'You’re offline.' })).toHaveCount(
    1,
  );
});

test('the calendar and the list open inside the big stage', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/date-picker/');
  await stage(page)
    .getByRole('button', { name: /due date/ })
    .click();
  await stage(page).getByRole('button', { name: 'Today' }).click();
  await expect(stage(page).getByRole('button', { name: /due date/ })).toHaveCount(0);
  await page.goto('/components/assignee-picker/');
  await stage(page)
    .getByRole('button', { name: /^Assignees/ })
    .click();
  // Everyone is chosen at the start, so a click takes someone out.
  await expect(stage(page).getByRole('button', { name: /Ravi Sen/ })).toBeVisible();
  await stage(page).getByText('Ravi Sen').last().click();
  await expect(stage(page).getByRole('button', { name: /Ravi Sen/ })).toHaveCount(0);
});

test('downloads only the demo that is open, and the next one when you point at it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const demos: string[] = [];
  page.on('request', (request) => {
    const name = /assets\/([\w-]+)\.demo-/.exec(request.url())?.[1];
    if (name) demos.push(name);
  });
  await page.goto('/components/decoding-text/', { waitUntil: 'networkidle' });
  expect(demos).toEqual(['decoding-text']);
  await nav(page).getByRole('link', { name: /^Dock/ }).hover();
  await expect.poll(() => demos).toEqual(['decoding-text', 'dock']);
});

test('nothing jumps while the page loads', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    Object.assign(window, { shift: 0 });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (Reflect.get(entry, 'hadRecentInput')) continue;
        const sum = Number(Reflect.get(window, 'shift')) + Number(Reflect.get(entry, 'value'));
        Object.assign(window, { shift: sum });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/components/decoding-text/', { waitUntil: 'networkidle' });
  expect(await page.evaluate(() => Number(Reflect.get(window, 'shift')))).toBeLessThan(0.05);
});

test('on a phone the list opens above the page and closes once you choose', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/components/decoding-text/', { waitUntil: 'networkidle' });
  const toggle = page.getByRole('button', { name: 'Browse the library' });
  await toggle.click();
  await nav(page).getByRole('link', { name: 'One-time code' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One-time code');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

test('another component opens at the top, also after scrolling on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const slug of ['area-chart', 'cover-flow', 'command-menu']) {
    await page.goto(`/components/${slug}/`);
    await expect(
      settings(page).locator('[data-settings]').locator('input, select, button, p').first(),
    ).toBeVisible();
    expect({ slug, top: await page.evaluate(() => scrollY) }).toEqual({ slug, top: 0 });
    await page.evaluate(() => scrollTo(0, 300));
    await page.waitForTimeout(200);
  }
});

test('on a wide screen the deals stand beside the component, and the rest below it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/agent-task/');
  const box = await stage(page).boundingBox();
  const deals = await page.getByRole('region', { name: 'Current deals' }).boundingBox();
  expect(deals?.x).toBeGreaterThan((box?.x ?? 0) + (box?.width ?? 0));
  const customize = await settings(page).boundingBox();
  // The component stands in a frame of 6 pixels, and the outer edges are in line.
  expect(customize?.x).toBe((box?.x ?? 0) - 6);
  expect(customize?.y).toBeGreaterThan((box?.y ?? 0) + (box?.height ?? 0));
  expect(box?.width).toBeGreaterThan(600);
  await page.getByRole('link', { name: 'On to Agent trace' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agent trace');
  const related = page.getByRole('region', { name: 'Goes well with' }).getByRole('link').first();
  await related.scrollIntoViewIfNeeded();
  await related.click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Agent trace');
});

test('the code is in color, folds, and shows any file', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/components/dock/');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Example' })).toContainText('<Dock');
  const file = page.getByRole('region', { name: 'dock.component.tsx' });
  const colors = await file
    .locator('code span span')
    .evaluateAll((pieces) => new Set(pieces.map((piece) => getComputedStyle(piece).color)).size);
  expect(colors).toBeGreaterThan(3);
  await page.getByRole('button', { name: /^Show all \d+ lines$/ }).click();
  await page.getByRole('combobox', { name: 'File' }).selectOption({ label: 'dock.styles.ts' });
  await expect(page.getByRole('region', { name: 'dock.styles.ts' })).toBeVisible();
  // What was changed in the live component is still there.
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(stage(page).getByRole('button', { name: 'Mail' })).toBeVisible();
});

for (const [scheme, chosen] of [
  ['light', 'Dark'],
  ['dark', 'Light'],
] as const) {
  test(`the stage can be ${chosen} on a ${scheme} page, and only the stage`, async ({ page }) => {
    await showTheme(page, scheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/components/decoding-text/');
    const box = page.locator('[data-backdrop]');
    await expect(stage(page).getByRole('button', { name: 'Next line' })).toBeVisible();
    const colors = () =>
      page.evaluate(() =>
        [document.querySelector('[data-backdrop]') ?? document.body, document.body].map(
          (node) => getComputedStyle(node).backgroundColor,
        ),
      );
    const [before, around] = await colors();
    await settings(page).getByRole('radio', { name: chosen }).check();
    await expect.poll(async () => (await colors())[0]).not.toBe(before);
    expect((await colors())[1]).toBe(around);
    expect(
      (await new AxeBuilder({ page }).include('[data-backdrop]').analyze()).violations,
    ).toEqual([]);
    await settings(page).getByRole('button', { name: 'Reset' }).click();
    await expect(box).toHaveCSS('background-color', before ?? '');
  });
}

test('in winter it snows behind a component, which can be paused, and in summer never', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.setFixedTime('2027-01-10T12:00:00');
  await page.goto('/components/dock/');
  const snow = page.locator('[data-season-fall] canvas');
  await expect(snow).toHaveCount(1);
  // The live component and the install panel.
  await expect(page.locator('canvas[data-season-cap]:visible')).toHaveCount(2);
  // It never takes a click away from the component.
  await page.getByRole('button', { name: 'Calendar' }).click();
  await expect(page.getByRole('button', { name: 'Calendar' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByRole('button', { name: 'Pause snow' }).click();
  await expect(page.getByRole('button', { name: 'Play snow' })).toBeVisible();

  const sidebar = page.getByRole('navigation', { name: 'Library' });
  await sidebar.getByRole('link', { name: /^Marquee/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Marquee' })).toBeVisible();
  await expect(snow).toHaveCount(1);
  await sidebar.getByRole('link', { name: 'Introduction' }).click();
  await expect(page).toHaveURL(/introduction/);
  await expect(snow).toHaveCount(0);

  await page.clock.setFixedTime('2027-07-10T12:00:00');
  await page.goto('/components/dock/');
  await expect(page.getByRole('button', { name: 'Calendar' })).toBeVisible();
  await expect(page.locator('[data-season-fall]')).toHaveCount(0);
  await expect(page.locator('canvas[data-season-cap]:visible')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pause snow' })).toHaveCount(0);
});

for (const [date, season, name] of [
  ['2027-10-10T12:00:00', 'autumn', 'leaves'],
  ['2027-04-10T12:00:00', 'spring', 'petals'],
] as const) {
  test(`in ${season} ${name} fall and settle, and can be paused`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', ({ message }) => errors.push(message));
    await page.clock.setFixedTime(date);
    await page.goto('/components/dock/');
    const sky = page.locator('[data-season-fall] canvas');
    await expect(page.locator(`[data-season-fall="${season}"] canvas`)).toHaveCount(1);
    const colored = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((node: HTMLCanvasElement) => {
          const { data } = node.getContext('2d')!.getImageData(0, 0, node.width, node.height);
          return data.filter((_, at) => at % 4 === 3).filter((alpha) => alpha > 0).length;
        });
    await expect.poll(() => colored('[data-season-fall] canvas')).toBeGreaterThan(100);
    expect(await colored('canvas[data-season-cap]')).toBeGreaterThan(200);
    await page.locator('canvas[data-season-ground]').scrollIntoViewIfNeeded();
    expect(await colored('canvas[data-season-ground]')).toBeGreaterThan(1000);

    const picture = () => sky.evaluate((node: HTMLCanvasElement) => node.toDataURL());
    const before = await picture();
    await expect.poll(picture).not.toBe(before);
    await page.getByRole('button', { name: `Pause ${name}` }).click();
    await page.waitForTimeout(100);
    const still = await picture();
    await page.waitForTimeout(300);
    expect(await picture()).toBe(still);

    // The home page has the same season, in the hero and below it.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator(`[data-effect="${season}"] canvas`)).toHaveCount(1);
    await expect(page.locator(`[data-season-fall="${season}"] canvas`)).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    expect(errors).toEqual([]);
  });
}

test('leaves hang still for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime('2027-10-10T12:00:00');
  await page.goto('/components/dock/');
  const sky = page.locator('[data-season-fall] canvas');
  await expect(sky).toHaveCount(1);
  await page.waitForTimeout(500);
  const picture = () => sky.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const before = await picture();
  await page.waitForTimeout(400);
  expect(await picture()).toBe(before);
  await expect(page.getByRole('button', { name: 'Pause leaves' })).toHaveCount(0);
});

test('leaves fly from the pointer and a click, and settled ones are swept up', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.setFixedTime('2027-10-10T12:00:00');
  await page.goto('/components/dock/');
  await page.getByRole('button', { name: 'Decline' }).click();
  const cap = page.locator('canvas[data-season-cap]:visible').first();
  const lying = () =>
    cap.evaluate((node: HTMLCanvasElement) => {
      const { data } = node.getContext('2d')!.getImageData(0, 0, node.width, node.height);
      return data.filter((alpha, at) => at % 4 === 3 && alpha > 0).length;
    });
  await expect.poll(lying).toBeGreaterThan(200);
  const before = await lying();
  // The leaves lie 60 pixels below the top of the canvas.
  const box = (await cap.boundingBox())!;
  for (let way = 0; way < 3; way += 1) {
    await page.mouse.move(box.x + 10, box.y + 56);
    await page.mouse.move(box.x + box.width - 10, box.y + 56, { steps: 25 });
  }
  expect(await lying()).toBeLessThan(before * 0.6);
  // New ones land there again.
  const swept = await lying();
  await page.mouse.move(5, 5);
  await expect.poll(lying, { timeout: 10_000 }).toBeGreaterThan(swept);

  // A click beside everything else throws leaves up right there.
  const spot = { x: 1262, y: 600 };
  const sky = page.locator('[data-season-fall] canvas');
  const near = () =>
    sky.evaluate((node: HTMLCanvasElement, { x, y }) => {
      const scale = node.width / node.clientWidth;
      const place = node.getBoundingClientRect();
      const left = (x - place.left - 40) * scale;
      const top = (y - place.top - 60) * scale;
      const size = 80 * scale;
      const { data } = node.getContext('2d')!.getImageData(left, top, size, size);
      return data.filter((alpha, at) => at % 4 === 3 && alpha > 0).length;
    }, spot);
  // The pointer comes to rest first, or its own wind would blow them away.
  await page.mouse.move(spot.x, spot.y);
  await page.waitForTimeout(400);
  const calm = await near();
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(near).toBeGreaterThan(calm + 100);
});

for (const [date, season] of [
  ['2027-10-10T12:00:00', 'autumn'],
  ['2027-04-10T12:00:00', 'spring'],
] as const) {
  test(`settled ones hop away from the pointer and a click in ${season}, also in the footer`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.clock.setFixedTime(date);
    await page.goto('/components/dock/');
    await page.getByRole('button', { name: 'Decline' }).click();

    for (const [name, ground] of [
      ['canvas[data-season-cap]:visible', 0],
      ['canvas[data-season-ground]', 1],
    ] as const) {
      const pile = page.locator(name).first();
      await pile.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      const box = (await pile.boundingBox())!;
      const edge = ground ? box.y + box.height - 14 : box.y + 56;
      const middle = box.x + box.width * 0.4;
      /** Which points are painted in the strip where the pointer goes. */
      const look = () =>
        pile.evaluate((node: HTMLCanvasElement) => {
          const scale = node.width / node.getBoundingClientRect().width;
          const { data } = node
            .getContext('2d')!
            .getImageData(node.width * 0.4 - 20 * scale, 0, 190 * scale, node.height);
          let points = '';
          for (let at = 3; at < data.length; at += 4) points += data[at] ? '1' : '0';
          return points;
        });
      /** The most that changes meanwhile. */
      const changes = async (act: (step: number) => Promise<unknown>) => {
        const before = await look();
        let most = 0;
        for (let step = 0; step < 16; step += 1) {
          await act(step);
          const now = await look();
          most = Math.max(most, Array.from(now).filter((point, at) => point !== before[at]).length);
        }
        return most;
      };
      const wait = async () => page.waitForTimeout(20);

      // Now and then a new one lands, which changes a little. Measured over 24 piles, the pointer
      // changed at least 131 points on the ground and 394 on a card, and waiting 31 and 131.
      const enough = ground ? 60 : 200;
      expect(await changes((step) => page.mouse.move(middle + step * 9, edge))).toBeGreaterThan(
        enough,
      );
      // They lie down again.
      await page.mouse.move(5, 5);
      await expect.poll(() => changes(wait)).toBeLessThan(enough);

      if (ground) {
        const jump = (step: number) => (step ? wait() : page.mouse.click(middle + 70, edge));
        expect(await changes(jump)).toBeGreaterThan(enough);
      }
    }
  });
}
