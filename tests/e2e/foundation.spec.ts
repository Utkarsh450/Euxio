import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { showTheme } from './show-theme';

const widths = [360, 768, 1280];

/** Colors are only right once everything has faded in. */
const settled = async (target: Locator) =>
  target.evaluate(async (node) => {
    await Promise.allSettled(node.getAnimations({ subtree: true }).map(({ finished }) => finished));
  });

test('page content is in the static HTML', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('React components that feel alive.');
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of widths) {
    test(`fits and passes axe at ${width}px in ${colorScheme}`, async ({ page }) => {
      await showTheme(page, colorScheme);
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
      // Wait for the notice to finish fading in, so its real colors are measured.
      await expect(page.getByRole('region', { name: 'Cookies' })).toHaveCSS('opacity', '1');
      await page.waitForTimeout(400);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.goto('/?show=blocks');
      await expect(page.locator('#huddle')).toBeVisible();
      await page.waitForTimeout(400);
      expect((await new AxeBuilder({ page }).include('#showcase').analyze()).violations).toEqual(
        [],
      );
    });
  }
}

test('saved theme survives a reload without a flash or console error', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));

  await page.goto('/');
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  // Without the app's scripts, only the head script can set the theme.
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');

  await page.unroute('**/assets/*.js');
  problems.length = 0;
  await page.reload();
  await expect(page.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  expect(problems).toEqual([]);
});

test('keyboard users can skip to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('text can grow to 200% without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto('/');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test('a shared tab link opens without a hydration error', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  await page.goto('/?show=blocks');
  await expect(page.locator('#huddle')).toBeVisible();
  await expect(
    page.locator('#showcase').getByRole('link', { name: 'Blocks', exact: true }),
  ).toHaveAttribute('aria-current', 'true');
  expect(problems).toEqual([]);
});

test('questions open one at a time without a jump', async ({ page }) => {
  await page.goto('/#questions');
  const cost = page.getByRole('button', { name: 'What does it cost?' });
  await cost.click();
  await expect(cost).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#questions').getByText('you don’t need an account')).toBeInViewport();
  await expect(page.getByRole('button', { name: 'What is this library?' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await page.waitForTimeout(400);
  expect((await new AxeBuilder({ page }).include('#questions').analyze()).violations).toEqual([]);
});

test('the agents circle, pause, and rest with reduced motion', async ({ page }) => {
  await page.goto('/#workflow');
  const logo = page.locator('#workflow .orbit-back').first();
  const place = () => logo.evaluate((node) => node.getBoundingClientRect().x);
  const before = await place();
  await expect.poll(place).not.toBe(before);
  await page.getByRole('button', { name: 'Pause agent animation' }).click();
  await expect(page.getByRole('button', { name: 'Play agent animation' })).toBeVisible();
  await page.waitForTimeout(100);
  const paused = await place();
  await page.waitForTimeout(300);
  expect(await place()).toBe(paused);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(logo).toHaveCSS('animation-name', 'none');
});

test('the install command never runs under its copy button', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/#install');
  const top = await page.locator('#install [role=tabpanel] p').evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getBoundingClientRect().top;
  });
  const copy = await page.getByRole('button', { name: 'Copy command' }).boundingBox();
  expect(copy).not.toBeNull();
  if (copy) expect(top).toBeGreaterThanOrEqual(copy.y + copy.height);
});

test('library pictures load', async ({ page }) => {
  await page.goto('/#library');
  const pictures = page.locator('#library img:visible');
  for (const picture of await pictures.all()) await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      pictures.evaluateAll(
        (all) =>
          all.filter((node) => node instanceof HTMLImageElement && node.naturalWidth === 0).length,
      ),
    )
    .toBe(0);
});

test('in winter snow settles on a few chosen places only', async ({ page }) => {
  await page.clock.setFixedTime('2027-01-10T12:00:00');
  await page.goto('/');
  const caps = page.locator('canvas[data-season-cap]:visible');
  // The chosen tab, a few cards, the two install panels and the questions.
  await expect(caps).toHaveCount(10);
  // The same falling snow as in the hero.
  await expect(page.locator('[data-season-fall] canvas')).toHaveCount(1);
  await expect(page.locator('[aria-current=true] > canvas[data-season-cap]')).toBeVisible();
  // Every cap is as wide as its element and lies on its top edge.
  const misplaced = () =>
    caps.evaluateAll(
      (all) =>
        all.filter((cap) => {
          const box = cap.getBoundingClientRect();
          const edge = cap.parentElement?.getBoundingClientRect();
          return (
            !edge ||
            Math.abs(box.left - edge.left) > 1 ||
            Math.abs(box.width - edge.width) > 1 ||
            Math.abs(box.top + 20 - edge.top) > 1
          );
        }).length,
    );
  await expect.poll(misplaced).toBe(0);
  // The snow moves along to the other tab.
  await page.getByRole('navigation', { name: 'Library' }).getByText('Blocks').click();
  await expect(caps).toHaveCount(10);
  await expect.poll(misplaced).toBe(0);

  await page.clock.setFixedTime('2027-07-10T12:00:00');
  await page.goto('/');
  await expect(page.locator('[data-effect]')).toHaveAttribute('data-effect', 'summer');
  await expect(page.locator('[data-season-fall]')).toHaveCount(0);
  await expect(caps).toHaveCount(0);
});

test('in winter snow falls into the footer and lies on the ground, but not on the pricing page', async ({
  page,
}) => {
  await page.clock.setFixedTime('2027-01-10T12:00:00');
  await page.goto('/');
  const painted = () =>
    page.locator('canvas[data-season-ground]').evaluate((node) => {
      if (!(node instanceof HTMLCanvasElement) || node.width === 0) return false;
      const { data } = node.getContext('2d')?.getImageData(0, node.height - 2, node.width, 1) ?? {};
      return data ? data.every((value, at) => at % 4 !== 3 || value > 0) : false;
    });
  await expect.poll(painted).toBe(true);
  // The falling snow ends exactly where the page ends, so it adds no empty space.
  const gap = () =>
    page.evaluate(
      () =>
        (document.querySelector('[data-season-fall]')?.getBoundingClientRect().bottom ?? 0) -
        document.body.getBoundingClientRect().bottom,
    );
  await expect.poll(async () => Math.abs(await gap())).toBeLessThanOrEqual(1);

  await page.getByRole('navigation', { name: 'Footer' }).getByText('Pricing').click();
  await expect(page).toHaveURL(/pricing/);
  await expect.poll(painted).toBe(false);
});

test('mascots draw on the headline by themselves, and only show the drawing with reduced motion', async ({
  page,
}) => {
  await page.goto('/#workflow');
  const stage = page.locator('[data-sketch]');
  await expect(stage.getByRole('button')).toHaveCount(0);
  const inked = () =>
    stage.locator('canvas').evaluate((node) => {
      if (!(node instanceof HTMLCanvasElement) || node.width === 0) return 0;
      const { data } = node.getContext('2d')?.getImageData(0, 0, node.width, node.height) ?? {};
      return data ? data.filter((value, at) => at % 4 === 3 && value > 0).length : 0;
    });
  await expect.poll(inked).toBeGreaterThan(500);
  const started = await inked();
  await expect.poll(inked).toBeGreaterThan(started);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  const finished = await inked();
  expect(finished).toBeGreaterThan(started);
  await page.waitForTimeout(400);
  expect(await inked()).toBe(finished);
  expect((await new AxeBuilder({ page }).include('#workflow').analyze()).violations).toEqual([]);
});

test('the install and theme cards play by themselves, and stand still with reduced motion', async ({
  page,
}) => {
  await page.goto('/');
  const cards = page.locator('#workflow [data-step]');
  const steps = () => cards.evaluateAll((all) => all.map((card) => card.getAttribute('data-step')));
  await expect(cards).toHaveCount(2);
  // Nothing runs before someone can see it.
  expect(await steps()).toEqual(['0', '0']);
  await cards.first().scrollIntoViewIfNeeded();
  await expect(cards.first()).toHaveAttribute('data-step', '2', { timeout: 10_000 });
  await expect(cards.last()).not.toHaveAttribute('data-step', '0');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(steps).toEqual(['2', '1']);
  await page.waitForTimeout(3000);
  expect(await steps()).toEqual(['2', '1']);
});

test('the finished HTML already holds the demos, not their loading boxes', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).not.toContain('data-loading');
  expect(html).toContain('Slide to confirm');
});

test('other pages do not download the demos, the effects or the animation library', async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  // With the slash, because the test server answers `/pricing` with the home page.
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  expect(scripts.length).toBeGreaterThan(0);
  // `layout-dashboard` and `layout-grid` are only icons. `layout-` alone is part of the animation library.
  const heavy = /demo|pixel-snow|dot-grid|layout-(?!dashboard|grid)|animate/;
  expect(scripts.filter((url) => heavy.test(url))).toEqual([]);
  // The list of routes only names files, it holds no code.
  const parts = scripts.filter((url) => !url.includes('/manifest-'));
  const code = await Promise.all(parts.map(async (url) => (await page.request.get(url)).text()));
  expect(
    code.filter((text) => text.includes('AnimatePresence') || text.includes('layoutId')),
  ).toEqual([]);
});

test('search opens with the keyboard, opens a component and returns focus', async ({ page }) => {
  // The shortcut works once the page's code has loaded.
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('ControlOrMeta+k');
  const field = page.getByRole('dialog').getByRole('combobox');
  await expect(field).toBeFocused();
  await settled(page.locator('dialog[open]'));
  expect((await new AxeBuilder({ page }).include('dialog[open]').analyze()).violations).toEqual([]);

  await field.fill('alert');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/components\/toast$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Toast stack');

  const trigger = page.getByRole('button', { name: 'Search components' });
  await trigger.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const [scheme, width] of [
  ['light', 1280],
  ['dark', 375],
] as const) {
  test(`search shows categories and what was viewed last, in ${scheme} at ${width}px`, async ({
    page,
  }) => {
    await showTheme(page, scheme);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/components/marquee/', { waitUntil: 'networkidle' });
    await page.goto('/components/dock/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Search components' }).click();
    const dialog = page.getByRole('dialog', { name: 'Search components' });
    const options = dialog.getByRole('option');
    await expect(options).toHaveText([/^Dock/, /^Marquee/]);
    await expect(options.first().locator('img:visible')).toHaveJSProperty('complete', true);
    await settled(page.locator('dialog[open]'));
    expect((await new AxeBuilder({ page }).include('dialog[open]').analyze()).violations).toEqual(
      [],
    );

    // The last category can be reached, and brings itself into view.
    const last = dialog.getByRole('group', { name: 'Categories' }).getByRole('button').last();
    await last.focus();
    await expect(last).toBeInViewport({ ratio: 0.9 });
    await dialog.getByRole('combobox').focus();

    // Without typing, the arrows walk through the pictures.
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');

    const category = dialog.getByRole('button', { name: /^Forms/ });
    await category.click();
    await expect(category).toHaveAttribute('aria-pressed', 'true');
    await expect(options.first()).toBeVisible();
    await settled(page.locator('dialog[open]'));
    expect((await new AxeBuilder({ page }).include('dialog[open]').analyze()).violations).toEqual(
      [],
    );
    // Nothing runs out of the screen, and the list scrolls inside its panel.
    const box = await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);

    await category.click();
    await dialog.getByRole('button', { name: 'Clear' }).click();
    await expect(dialog.getByText('Newest', { exact: true })).toBeVisible();
    // Opened again halfway through closing, it is simply open.
    await page.keyboard.press('Escape');
    await page.keyboard.press('ControlOrMeta+k');
    await expect(dialog.getByRole('combobox')).toBeFocused();
  });
}

for (const width of [360, 640, 768, 900, 1024, 1280, 1440, 1536, 1920]) {
  test(`header parts do not overlap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const overlaps = await page.locator('header').evaluate((header) => {
      const boxes = [...header.querySelectorAll('a, button, nav + span')]
        .map((element) => element.getBoundingClientRect())
        .filter((box) => box.width > 0)
        .toSorted((a, b) => a.left - b.left);
      return boxes.filter((box, index) => index > 0 && box.left < (boxes[index - 1]?.right ?? 0))
        .length;
    });
    expect(overlaps).toBe(0);
  });
}

test('cookie choice is remembered and can be changed from the footer', async ({ page }) => {
  await page.goto('/privacy');
  const notice = page.getByRole('region', { name: 'Cookies' });
  await notice.getByRole('button', { name: 'Decline' }).click();
  await expect(notice).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await page.getByRole('button', { name: 'Cookie settings' }).click();
  await expect(notice).toBeFocused();
});

/**
 * A picture of the hero's top left corner, where there is only background. Without the light behind
 * it: Chrome rounds that dark gradient a little differently each time, which nobody can see.
 */
const corner = async (page: Page) => {
  const picture = await page.screenshot({
    clip: { x: 0, y: 80, width: 360, height: 360 },
    style: '.season-light { visibility: hidden }',
  });
  return picture.toString('base64');
};
const changes = async (page: Page) => {
  const before = await corner(page);
  await page.waitForTimeout(400);
  return (await corner(page)) !== before;
};

test('in winter the hero shows only snow, which can be paused', async ({ page }) => {
  await page.clock.setFixedTime('2027-01-10T12:00:00');
  await page.goto('/');
  await expect(page.locator('[data-effect] canvas')).toHaveCount(1);
  await expect(page.locator('[data-effect]')).toHaveAttribute('data-effect', 'winter');
  expect(await changes(page)).toBe(true);
  await page.getByRole('button', { name: 'Pause snow' }).click();
  await page.mouse.move(700, 790);
  await page.waitForTimeout(1500);
  expect(await changes(page)).toBe(false);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('[data-effect] canvas')).toHaveCount(1);
  // It draws once, however long that takes on a busy computer, and then stays as it is.
  await expect.poll(() => changes(page)).toBe(false);
  expect(await changes(page)).toBe(false);
});

test('the rest of the year the dots react to the pointer, then come to rest', async ({ page }) => {
  await page.clock.setFixedTime('2027-07-10T12:00:00');
  await page.goto('/');
  await expect(page.locator('[data-effect]')).toHaveAttribute('data-effect', 'summer');
  await expect(page.locator('[data-effect] canvas')).toHaveCount(1);
  await expect.poll(() => changes(page)).toBe(false);
  const resting = await corner(page);
  await page.mouse.move(40, 200);
  await page.mouse.move(240, 260, { steps: 5 });
  expect(await corner(page)).not.toBe(resting);
  await page.mouse.move(700, 790);
  await expect.poll(() => changes(page)).toBe(false);
});

test('light runs around the metal buttons, except with reduced motion', async ({ page }) => {
  await page.goto('/');
  for (const button of [
    page.getByRole('link', { name: 'Browse components' }),
    page.getByRole('link', { name: 'Login' }),
  ]) {
    const light = button.locator('.pill-light').last();
    const angle = () => light.evaluate((node) => getComputedStyle(node).rotate);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const before = await angle();
    await expect.poll(angle).not.toBe(before);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(light).toHaveCSS('animation-name', 'none');
  }
});

test('a component page does no work while nothing on it moves', async ({ page }) => {
  await page.clock.setFixedTime('2027-07-10T12:00:00');
  await page.goto('/components/tilt-card/');
  await page.getByRole('button', { name: 'Decline' }).click();
  const client = await page.context().newCDPSession(page);
  await client.send('Performance.enable');
  const styled = async () => {
    const { metrics } = await client.send('Performance.getMetrics');
    return metrics.find(({ name }) => name === 'RecalcStyleCount')?.value ?? 0;
  };
  await page.waitForTimeout(1500);
  const before = await styled();
  await page.waitForTimeout(1000);
  // An animation that is not left to the graphics card would be 60.
  expect((await styled()) - before).toBeLessThan(10);
});

test('buttons lift on hover, but not with reduced motion', async ({ page }) => {
  await page.goto('/');
  const github = page.getByRole('link', { name: 'Star on GitHub' });
  await github.hover();
  await expect(github).toHaveCSS('translate', '0px -2px');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(github).toHaveCSS('translate', 'none');
});
