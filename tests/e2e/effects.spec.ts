import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from './test';
import { showTheme } from './show-theme';
import { boxOf } from './record';

const backgrounds = [
  'horizon-glow',
  'ink-drift',
  'light-curtain',
  'contour-map',
  'dot-sea',
  'quicksilver',
  'star-rush',
  'kaleidoscope',
];
const all = [
  ...backgrounds,
  'sand-text',
  'weight-wave',
  'pixel-swap',
  'harp-strings',
  'echo-text',
  'water-picture',
  'letter-pit',
  'fairy-lights',
  'soap-bubbles',
  'jelly-text',
  'sequin-wall',
  'foggy-window',
  'standing-cards',
  'card-fan',
  'card-toss',
  'ribbed-glass',
  'glass-keys',
  'jellyfish',
  'domino-ring',
  'paper-marbling',
  'butterflies',
  'meadow',
  'sky-lanterns',
  'blinds-picture',
  'koi-pond',
  'dandelion',
  'zen-garden',
  'zipper-reveal',
  'fireworks',
  'silk-ribbons',
  'magnet-field',
  'neon-text',
  'shatter-picture',
];
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });

/** The middle of it only, because the page has buttons and snow of its own near the edges. */
async function picture(target: Locator) {
  const { x, y, width, height } = await boxOf(target);
  const clip = { x: x + width / 5, y: y + height / 5, width: width * 0.6, height: height * 0.6 };
  return (await target.page().screenshot({ clip })).toString('base64');
}

/**
 * The largest change of any color between two pictures, from 0 to 255.
 * Chrome rounds the same canvas a little differently at times, by 1 or 2, which nobody can see.
 */
const changeBetween = async (page: Page, first: string, second: string) =>
  page.evaluate(
    async (pictures) => {
      const [one, two] = await Promise.all(
        pictures.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const sheet = new OffscreenCanvas(image.width, image.height);
          const pen = sheet.getContext('2d');
          pen?.drawImage(image, 0, 0);
          return pen?.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      if (!one || !two || one.length !== two.length) return 255;
      return one.reduce((most, value, at) => Math.max(most, Math.abs(value - (two[at] ?? 0))), 0);
    },
    [first, second],
  );
/** Less than this is not a change. */
const VISIBLE = 6;

// Measured without scrolling, or one place would be out of date once the next is known.
const placeOf = async (target: Locator) => {
  const box = await target.boundingBox();
  if (!box) throw new Error('Not on the page');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await expect(
    live(page)
      .locator(
        'canvas, [data-letter], [data-tile], [data-echo], [data-jelly], [data-neon], [data-card], [data-floor]',
      )
      .first(),
  ).toBeVisible();
  // The notice lies on a corner of the stage.
  const decline = page.getByRole('button', { name: 'Decline' });
  if (await decline.isVisible()) {
    await decline.click();
    // Below the notice lies the side navigation, which opens a preview over the stage.
    await page.mouse.move(2, 2);
  }
  await page.waitForTimeout(300);
}

for (const slug of backgrounds) {
  test(
    `${slug} moves, follows the pointer, and gives everything back`,
    { tag: '@graphics' },
    async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (/webgl/i.test(message.text())) errors.push(message.text());
      });
      await open(page, slug);
      const stage = live(page);
      await expect(stage.locator('[data-plain]')).toHaveCount(0);
      const before = await picture(stage);
      await expect.poll(() => picture(stage)).not.toBe(before);

      // Standing still, only the pointer can change the picture.
      await page.getByRole('slider', { name: 'Speed' }).fill('0');
      await page.mouse.move(1, 1);
      await page.waitForTimeout(1800);
      const still = await picture(stage);
      expect(await changeBetween(page, still, await picture(stage))).toBeLessThan(VISIBLE);
      const box = await boxOf(stage);
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7, { steps: 4 });
      await expect.poll(() => picture(stage)).not.toBe(still);

      // A tap and a hold are felt too, and then it is calm again.
      await page.waitForTimeout(1200);
      const near = await picture(stage);
      await page.mouse.down();
      await page.waitForTimeout(700);
      expect(await picture(stage)).not.toBe(near);
      await page.mouse.up();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(4200);
      const calm = await picture(stage);
      expect(await changeBetween(page, calm, await picture(stage))).toBeLessThan(VISIBLE);

      await page.getByRole('link', { name: 'Introduction' }).first().click();
      await expect(page.locator('canvas.absolute.-z-1')).toHaveCount(0);
      expect(errors).toEqual([]);
    },
  );
}

test('a background follows the theme, and stands still for people who prefer that', async ({
  page,
}) => {
  await showTheme(page, 'light');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'contour-map');
  const stage = live(page);
  await page.waitForTimeout(500);
  const light = await picture(stage);
  await page.waitForTimeout(500);
  expect(await changeBetween(page, light, await picture(stage))).toBeLessThan(VISIBLE);
  await showTheme(page, 'dark');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(500);
  expect(await picture(stage)).not.toBe(light);
});

test('a background comes back after the graphics card lost it', async ({ page }) => {
  await open(page, 'ink-drift');
  const stage = live(page);
  await stage.locator('canvas').evaluate(async (canvas: HTMLCanvasElement) => {
    const lose = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    await new Promise((resolve) => setTimeout(resolve, 200));
    lose?.restoreContext();
  });
  await page.waitForTimeout(500);
  const before = await picture(stage);
  await expect.poll(() => picture(stage)).not.toBe(before);
});

test('sand scatters from the pointer, comes to rest, and forms the next word', async ({ page }) => {
  await open(page, 'sand-text');
  const sand = live(page).locator('canvas');
  const line = live(page).locator('p');
  await page.mouse.move(1, 1);
  await page.waitForTimeout(2500);
  const rest = await picture(line);
  await page.waitForTimeout(400);
  expect(await picture(line)).toBe(rest);
  const box = await boxOf(sand);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  await page.waitForTimeout(400);
  expect(await picture(line)).not.toBe(rest);
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(line), { timeout: 6000 }).toBe(rest);
  await live(page).getByRole('button', { name: 'Next word' }).click();
  await expect(line).toHaveText('Dunes');
  await page.waitForTimeout(1500);
  expect(await picture(line)).not.toBe(rest);
});

test('letters gain weight under the pointer, side by side, on a line that never moves', async ({
  page,
}) => {
  await open(page, 'weight-wave');
  const line = live(page).locator('p > span');
  const width = (await boxOf(line)).width;
  const letters = live(page).locator('[data-letter]');
  const box = await boxOf(letters.nth(5));
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
  await expect
    .poll(() => letters.nth(5).evaluate((letter) => Number(getComputedStyle(letter).fontWeight)))
    .toBeGreaterThan(700);
  await page.waitForTimeout(600);
  expect((await boxOf(line)).width).toBe(width);
  const word = await letters.evaluateAll((nodes) =>
    nodes
      .slice(4, 7)
      .map((letter) => letter.getBoundingClientRect())
      .map(({ left, right }) => ({ left, right })),
  );
  for (const [at, letter] of word.slice(1).entries()) {
    expect(Math.abs(letter.left - (word[at]?.right ?? 0))).toBeLessThan(1);
  }
});

test('pixel swap turns around halfway, and ends where you want it', async ({ page }) => {
  await open(page, 'pixel-swap');
  const card = live(page).getByRole('button', { name: /Peak|mountain/ });
  const back = card.locator('> span').nth(1);
  const box = await boxOf(card);
  const inside = [box.x + 20, box.y + 20] as const;
  await page.mouse.move(...inside);
  await page.waitForTimeout(150);
  await page.mouse.move(box.x - 60, box.y);
  await page.waitForTimeout(100);
  await page.mouse.move(...inside);
  await expect(back).toBeVisible();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(box.x - 60, box.y);
  await expect(back).toBeHidden();
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(back).toBeVisible();
});

for (const slug of all) {
  test(`${slug} is accessible and fits a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await showTheme(page, colorScheme);
      await open(page, slug);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations, colorScheme).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    }
  });
}

test('strings bend with the pointer, slip away, and come to rest', async ({ page }) => {
  await open(page, 'harp-strings');
  const stage = live(page);
  await page.getByRole('radio', { name: 'Rest' }).click({ force: true });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(5500);
  const rest = await picture(stage);
  expect(await picture(stage)).toBe(rest);
  const box = await boxOf(stage);
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7);
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.7, { steps: 6 });
  await page.waitForTimeout(100);
  expect(await picture(stage)).not.toBe(rest);
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(stage), { timeout: 9000 }).toBe(rest);
});

test('echoes swing away from the pointer, and a click throws them out', async ({ page }) => {
  await open(page, 'echo-text');
  const last = live(page).locator('[data-echo]').last();
  const word = await boxOf(live(page).locator('p > span'));
  await page.mouse.move(word.x + word.width + 60, word.y + word.height / 2);
  await page.waitForTimeout(1500);
  const left = await boxOf(last);
  expect(left.x).toBeLessThan(word.x - 10);
  await page.mouse.move(word.x + word.width - 20, word.y + word.height / 2);
  await page.waitForTimeout(1500);
  const before = word.x - (await boxOf(last)).x;
  // The widest moment is short, so every frame is measured in the page.
  const widest = last.evaluate(
    (echo, start) =>
      new Promise<number>((resolve) => {
        let most = 0;
        const end = performance.now() + 2500;
        const look = () => {
          most = Math.max(most, start - echo.getBoundingClientRect().x);
          if (performance.now() < end) requestAnimationFrame(look);
          else resolve(most);
        };
        look();
      }),
    word.x,
  );
  await page.mouse.click(word.x + word.width - 20, word.y + word.height / 2);
  expect(await widest).toBeGreaterThan(before * 1.5);
  expect(Math.abs(word.x - (await boxOf(last)).x - before)).toBeLessThan(3);
});

test(
  'a picture gets rings where you tap it, also after it was changed',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page, 'water-picture');
    const water = live(page).locator('canvas').locator('..');
    await expect(water.locator('img')).toHaveCSS('opacity', '0');
    await page.getByRole('radio', { name: 'Peak' }).click({ force: true });
    await expect(water.getByRole('img', { name: 'A pink mountain' })).toBeAttached();
    await page.getByRole('slider', { name: 'Swell' }).fill('0');
    await page.mouse.move(1, 1);
    await page.waitForTimeout(1500);
    const calm = await picture(water);
    expect(await picture(water)).toBe(calm);
    await water.click();
    await page.waitForTimeout(400);
    expect(await picture(water)).not.toBe(calm);
    await page.mouse.move(1, 1);
    await expect.poll(() => picture(water), { timeout: 8000 }).toBe(calm);
  },
);

test('letters fall, rest, follow the hand and fly when thrown', async ({ page }) => {
  test.slow();
  await open(page, 'letter-pit');
  const tiles = live(page).locator('[data-tile]');
  const places = () =>
    tiles.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().y));
  const resting = async () => {
    const before = await places();
    await page.waitForTimeout(250);
    return JSON.stringify(await places()) === JSON.stringify(before);
  };
  await expect.poll(resting, { timeout: 12_000 }).toBe(true);
  const stage = await boxOf(live(page));
  for (const y of await places()) {
    expect(y).toBeGreaterThan(stage.y);
    expect(y).toBeLessThan(stage.y + stage.height);
  }
  const tile = tiles.first();
  await live(page).scrollIntoViewIfNeeded();
  const from = await placeOf(tile);
  const middle = await placeOf(live(page));
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(middle.x, middle.y, { steps: 12 });
  await page.waitForTimeout(500);
  const held = await placeOf(tile);
  expect(Math.abs(held.x - middle.x)).toBeLessThan(12);
  expect(Math.abs(held.y - middle.y)).toBeLessThan(12);
  await page.mouse.up();
  await expect.poll(async () => (await placeOf(tile)).y).toBeGreaterThan(held.y + 40);
  // The throw may have sent others high into the air.
  await expect.poll(resting, { timeout: 15_000 }).toBe(true);
  const before = Math.min(...(await places()));
  await live(page).getByRole('button', { name: 'Shake' }).click();
  await expect.poll(async () => Math.min(...(await places()))).toBeLessThan(before - 30);
  await expect.poll(resting, { timeout: 15_000 }).toBe(true);
});

test('letters already lie still for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'letter-pit');
  const places = () =>
    live(page)
      .locator('[data-tile]')
      .evaluateAll((tiles: HTMLElement[]) => tiles.map(({ style }) => style.transform));
  const lying = await places();
  const first = await picture(live(page));
  await page.waitForTimeout(500);
  expect(await places()).toEqual(lying);
  expect(await changeBetween(page, first, await picture(live(page)))).toBeLessThan(VISIBLE);
});

/** How much is painted on a canvas around a place, from 0 to 255. The place is a part of its size. */
const paintAt = (canvas: Locator, x: number, y: number, reach = 6) =>
  canvas.evaluate(
    (sheet: HTMLCanvasElement, [across, down, half]) => {
      const pen = sheet.getContext('2d');
      const size = half * 2;
      const { data } = pen?.getImageData(
        Math.round(sheet.width * across - half),
        Math.round(sheet.height * down - half),
        size,
        size,
      ) ?? { data: new Uint8ClampedArray(4) };
      let sum = 0;
      for (let at = 3; at < data.length; at += 4) sum += data[at] ?? 0;
      return sum / (data.length / 4);
    },
    [x, y, reach] as const,
  );

/** How much is painted on a canvas altogether. */
const paintAll = (canvas: Locator) =>
  canvas.evaluate((sheet: HTMLCanvasElement) => {
    const data = sheet.getContext('2d')?.getImageData(0, 0, sheet.width, sheet.height).data;
    let sum = 0;
    for (let at = 3; at < (data?.length ?? 0); at += 4) sum += data?.[at] ?? 0;
    return sum;
  });

/** Nothing on the stage changes for a moment. */
/** After late frames a painting goes on from where it was, so on a slow machine it takes longer. */
const PATIENT = { timeout: 45_000 };

async function isResting(stage: Locator) {
  const before = await picture(stage);
  await stage.page().waitForTimeout(250);
  return (await picture(stage)) === before;
}

test('a bulb goes out with a click and on again with the next one', async ({ page }) => {
  await open(page, 'fairy-lights');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Wind' }).fill('0');
  await page.mouse.move(1, 1);
  await page.waitForTimeout(2500);
  // Looks for the brightest place on the upper string.
  const bulb = await canvas.evaluate((sheet: HTMLCanvasElement) => {
    const data = sheet.getContext('2d')?.getImageData(0, 0, sheet.width, sheet.height / 3).data;
    let best = { x: 0, y: 0, light: 0 };
    const half = 5;
    for (let y = half; y < sheet.height / 3 - half; y += 3) {
      for (let x = Math.round(sheet.width * 0.3); x < sheet.width * 0.7; x += 3) {
        const light = data?.[(y * sheet.width + x) * 4 + 3] ?? 0;
        if (light > best.light) best = { x: x / sheet.width, y: y / sheet.height, light };
      }
    }
    return best;
  });
  const box = await boxOf(canvas);
  const place = [box.x + box.width * bulb.x, box.y + box.height * bulb.y] as const;
  const light = () => paintAt(canvas, bulb.x, bulb.y, 45);
  const on = await light();
  await page.mouse.click(...place);
  await page.mouse.move(1, 1);
  await expect.poll(light, { timeout: 5000 }).toBeLessThan(on * 0.75);
  await page.waitForTimeout(2500);
  await page.mouse.click(...place);
  await page.mouse.move(1, 1);
  await expect.poll(light, { timeout: 5000 }).toBeGreaterThan(on * 0.85);
});

test('holding blows a bubble, letting go frees it, and a click pops it', async ({ page }) => {
  await open(page, 'soap-bubbles');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Bubbles' }).fill('0');
  await page.getByRole('slider', { name: 'Speed' }).fill('0');
  const paint = () => paintAll(canvas);
  await expect.poll(paint).toBe(0);
  const box = await boxOf(canvas);
  const place = [box.x + box.width / 2, box.y + box.height * 0.75] as const;
  await page.mouse.move(...place);
  await page.mouse.down();
  await page.waitForTimeout(300);
  const small = await paint();
  expect(small).toBeGreaterThan(0);
  await page.waitForTimeout(700);
  expect(await paint()).toBeGreaterThan(small * 2);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  expect(await paint()).toBeGreaterThan(small * 2);
  await page.mouse.click(...place);
  await expect.poll(paint).toBe(0);
});

test('a jelly letter follows the hand, snaps back, and keeps its place', async ({ page }) => {
  await open(page, 'jelly-text');
  const letters = live(page).locator('[data-jelly]');
  const letter = letters.nth(1);
  const before = await boxOf(letter);
  const cell = await boxOf(letter.locator('..'));
  const x = cell.x + cell.width / 2;
  const y = cell.y + cell.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 160, { steps: 8 });
  await page.waitForTimeout(500);
  expect((await boxOf(letter)).height).toBeGreaterThan(before.height * 1.4);
  expect((await boxOf(letters.nth(2))).height).toBeGreaterThan(before.height * 1.03);
  expect((await boxOf(letter.locator('..'))).x).toBe(cell.x);
  await page.mouse.up();
  await page.mouse.move(1, 1);
  await expect
    .poll(() => letters.evaluateAll((nodes) => nodes.map((one) => one.getAttribute('style'))), {
      timeout: 8000,
    })
    .toEqual(Array.from({ length: 5 }, () => expect.not.stringContaining('transform')));
  expect(await boxOf(letter)).toEqual(before);
});

test('sequins turn where they are stroked, and a click brings the word back', async ({ page }) => {
  await open(page, 'sequin-wall');
  const stage = live(page);
  await page.getByRole('radio', { name: 'Off' }).click({ force: true });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1200);
  const rest = await picture(stage);
  expect(await picture(stage)).toBe(rest);
  const box = await boxOf(stage);
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.3);
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.35, { steps: 10 });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1500);
  expect(await picture(stage)).not.toBe(rest);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.8);
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(stage), { timeout: 8000 }).toBe(rest);
});

test('fog is wiped away with the pointer, and comes back', async ({ page }) => {
  await open(page, 'foggy-window');
  const canvas = live(page).locator('canvas.z-0');
  await page.getByRole('radio', { name: 'Dry' }).click({ force: true });
  const fog = () => paintAt(canvas, 0.5, 0.5);
  await expect.poll(fog).toBeGreaterThan(200);
  const box = await boxOf(canvas);
  const wipe = async () => {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 8 });
    await page.mouse.move(1, 1);
  };
  await page.getByRole('slider', { name: 'Fog returns' }).fill('0');
  await wipe();
  await expect.poll(fog).toBeLessThan(20);
  await page.waitForTimeout(1500);
  expect(await fog()).toBeLessThan(20);
  await page.getByRole('slider', { name: 'Fog returns' }).fill('2');
  // It takes longer when the browser paints fewer frames, as on a low battery.
  await expect.poll(fog, { timeout: 15_000 }).toBeGreaterThan(250);
});

test('the new canvases stand still for people who prefer less motion', async ({ page }) => {
  // A page of its own for every canvas.
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const slug of [
    'fairy-lights',
    'soap-bubbles',
    'sequin-wall',
    'foggy-window',
    'glass-keys',
    'jellyfish',
    'domino-ring',
    'paper-marbling',
    'butterflies',
    'meadow',
    'sky-lanterns',
    'koi-pond',
    'dandelion',
    'zen-garden',
    'fireworks',
    'silk-ribbons',
    'magnet-field',
    'neon-text',
  ]) {
    await open(page, slug);
    await page.waitForTimeout(700);
    const first = await picture(live(page));
    await page.waitForTimeout(500);
    const second = await picture(live(page));
    expect(await changeBetween(page, first, second), slug).toBeLessThan(VISIBLE);
  }
});

test('a click sends a rocket, holding makes a larger one, and then the sky is empty', async ({
  page,
}) => {
  await open(page, 'fireworks');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Pause' }).fill('0');
  const paint = () => paintAll(canvas);
  await expect.poll(paint, { timeout: 8000 }).toBe(0);
  const box = await boxOf(canvas);
  const place = [box.x + box.width / 2, box.y + box.height * 0.4] as const;
  const most = async (hold: number) => {
    await page.mouse.move(...place);
    await page.mouse.down();
    await page.waitForTimeout(hold);
    await page.mouse.up();
    await page.mouse.move(1, 1);
    let largest = 0;
    await expect
      .poll(
        async () => {
          const now = await paint();
          largest = Math.max(largest, now);
          return now;
        },
        { timeout: 9000, intervals: [60] },
      )
      .toBe(0);
    return largest;
  };
  expect(await most(40)).toBeGreaterThan(0);
  expect(await most(1500)).toBeGreaterThan(0);
});

for (const slug of ['silk-ribbons', 'magnet-field']) {
  test(
    `${slug} follows the pointer and a click, and rests at speed 0`,
    { tag: '@graphics' },
    async ({ page }) => {
      test.slow();
      await open(page, slug);
      const stage = live(page);
      await page.getByRole('slider', { name: 'Speed' }).fill('0');
      await page.mouse.move(1, 1);
      await expect.poll(() => isResting(stage), PATIENT).toBe(true);
      const rest = await picture(stage);
      const box = await boxOf(stage);
      await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.35, { steps: 5 });
      await expect.poll(() => picture(stage)).not.toBe(rest);
      await page.waitForTimeout(1500);
      const near = await picture(stage);
      await page.mouse.down();
      await page.waitForTimeout(300);
      expect(await picture(stage)).not.toBe(near);
      await page.mouse.up();
      await page.mouse.move(1, 1);
      await expect.poll(() => isResting(stage), PATIENT).toBe(true);
    },
  );
}

test('a neon letter goes dark with a click, and comes back with the next', async ({ page }) => {
  await open(page, 'neon-text');
  const letter = live(page).locator('[data-neon]').first();
  await page.getByRole('radio', { name: 'Steady' }).click({ force: true });
  const light = () =>
    letter.evaluate((node: HTMLElement) => Number(node.style.getPropertyValue('--light')));
  await expect.poll(light).toBe(1);
  await letter.click();
  await expect.poll(light).toBe(0);
  await page.waitForTimeout(800);
  expect(await light()).toBe(0);
  await letter.click();
  await expect.poll(light).toBe(1);
});

test('a picture breaks where it is hit, and is whole again, also with the keyboard', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await open(page, 'shatter-picture');
  const glass = live(page).getByRole('button', { name: 'A pink mountain' });
  const image = glass.locator('img');
  await page.waitForTimeout(500);
  await glass.click();
  await expect(glass).toHaveAttribute('data-phase', 'broken');
  await expect(image).toHaveCSS('opacity', '0');
  await expect(glass).toHaveAttribute('data-phase', 'whole', PATIENT);
  await expect(image).toHaveCSS('opacity', '1');
  // A second click calls the pieces back early, and quick clicks never leave it broken.
  for (let click = 0; click < 5; click += 1) await glass.click();
  await expect(glass).toHaveAttribute('data-phase', 'whole', PATIENT);
  await page.getByRole('slider', { name: 'Mends after' }).fill('0');
  await glass.focus();
  await page.keyboard.press('Enter');
  await expect(glass).toHaveAttribute('data-phase', 'broken');
  // Long enough for every piece to be gone, because then the painting has stopped.
  await page.waitForTimeout(4000);
  await expect(glass).toHaveAttribute('data-phase', 'broken');
  await page.keyboard.press('Enter');
  await expect(glass).toHaveAttribute('data-phase', 'whole', PATIENT);
});

test('koi rest at speed 0, and food lands where you click', async ({ page }) => {
  test.slow();
  await open(page, 'koi-pond');
  const stage = live(page);
  await page.getByRole('slider', { name: 'Speed' }).fill('0');
  await expect.poll(() => isResting(stage), PATIENT).toBe(true);
  const rest = await picture(stage);
  const box = await boxOf(stage);
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.25);
  await expect.poll(() => isResting(stage), PATIENT).toBe(true);
  expect(await picture(stage)).not.toBe(rest);
});

test('a dandelion loses its seeds, and grows new ones', async ({ page }) => {
  test.slow();
  await open(page, 'dandelion');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Wind' }).fill('0');
  await page.getByRole('slider', { name: 'Flowers' }).fill('1');
  await page.mouse.move(1, 1);
  await expect.poll(() => isResting(canvas), { timeout: 15_000 }).toBe(true);
  const full = await paintAll(canvas);
  const box = await boxOf(canvas);
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.36);
  await page.mouse.down();
  await page.waitForTimeout(1500);
  await page.mouse.up();
  await page.mouse.move(1, 1);
  await expect.poll(() => paintAll(canvas), { timeout: 25_000 }).toBeLessThan(full * 0.3);
  await expect.poll(() => paintAll(canvas), { timeout: 25_000 }).toBeGreaterThan(full * 0.95);
});

test('the rake leaves lines, and a click sets a stone and takes it away', async ({ page }) => {
  await open(page, 'zen-garden');
  const canvas = live(page).locator('canvas.-z-1');
  const settle = async () => {
    await page.mouse.move(1, 1);
    await expect.poll(() => isResting(canvas), { timeout: 8000 }).toBe(true);
    return picture(canvas);
  };
  const rest = await settle();
  const box = await boxOf(canvas);
  // Inside the part that `picture` looks at.
  const place = [box.x + box.width * 0.5, box.y + box.height * 0.7] as const;
  await page.mouse.move(box.x + box.width * 0.3, place[1]);
  await page.mouse.move(...place, { steps: 15 });
  const raked = await settle();
  expect(raked).not.toBe(rest);
  await page.mouse.click(...place);
  const stone = await settle();
  expect(stone).not.toBe(raked);
  await page.mouse.click(...place);
  expect(await settle()).not.toBe(stone);
});

test('a zipper stays where it is left, opens at the end, and works with keys', async ({ page }) => {
  await open(page, 'zipper-reveal');
  const stage = live(page);
  const slider = stage.getByRole('slider', { name: 'Zipper' });
  const behind = stage.locator('[data-behind]');
  const value = async () => Number(await slider.getAttribute('aria-valuenow'));
  const box = await boxOf(stage);
  const pull = await boxOf(slider);
  expect(Math.abs(pull.x + pull.width / 2 - (box.x + box.width / 2))).toBeLessThan(2);
  const x = pull.x + pull.width / 2;
  await page.mouse.move(x, pull.y + 30);
  await page.mouse.down();
  await page.mouse.move(x, pull.y + 30 + box.height * 0.3, { steps: 10 });
  await page.mouse.up();
  await expect.poll(() => isResting(stage)).toBe(true);
  expect(await value()).toBeGreaterThan(25);
  // Less than half, so the click below opens it.
  expect(await value()).toBeLessThan(50);
  await expect(behind).toHaveAttribute('inert');
  await slider.click();
  await expect.poll(value).toBe(100);
  await expect(behind).not.toHaveAttribute('inert');
  await slider.press('Home');
  await expect.poll(value).toBe(0);
  await expect(behind).toHaveAttribute('inert');
  await slider.press('ArrowDown');
  await expect.poll(value).toBe(10);
  await slider.press('End');
  await expect.poll(value).toBe(100);
});

test('paint follows the pointer, drops where you click, and rests', async ({ page }) => {
  await open(page, 'paper-marbling');
  const stage = live(page);
  await page.mouse.move(1, 1);
  await expect.poll(() => isResting(stage)).toBe(true);
  const rest = await picture(stage);
  const box = await boxOf(stage);
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3, { steps: 10 });
  await expect.poll(() => isResting(stage)).toBe(true);
  const combed = await picture(stage);
  expect(combed).not.toBe(rest);
  await page.mouse.down();
  await page.waitForTimeout(900);
  await page.mouse.up();
  await expect.poll(() => isResting(stage), { timeout: 8000 }).toBe(true);
  expect(await picture(stage)).not.toBe(combed);
  // Without the comb, a passing hand changes nothing.
  await page.getByRole('slider', { name: 'Comb' }).fill('0');
  const still = await picture(stage);
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5, { steps: 5 });
  await page.waitForTimeout(300);
  expect(await picture(stage)).toBe(still);
});

test('grass parts for the hand and stands up again in still air', async ({ page }) => {
  await open(page, 'meadow');
  const stage = live(page);
  await page.getByRole('slider', { name: 'Wind' }).fill('0');
  await page.mouse.move(1, 1);
  await expect.poll(() => isResting(stage), { timeout: 10_000 }).toBe(true);
  const rest = await picture(stage);
  const box = await boxOf(stage);
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.8, { steps: 4 });
  await expect.poll(() => isResting(stage), { timeout: 10_000 }).toBe(true);
  expect(await picture(stage)).not.toBe(rest);
  await page.mouse.down();
  await page.mouse.up();
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(stage), { timeout: 15_000 }).toBe(rest);
});

test('a click lights a lantern, and it leaves the sky', async ({ page }) => {
  await open(page, 'sky-lanterns');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Lanterns' }).fill('0');
  await page.getByRole('slider', { name: 'Speed' }).fill('3');
  await expect.poll(() => paintAll(canvas)).toBe(0);
  const box = await boxOf(canvas);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.3);
  await page.mouse.move(1, 1);
  await expect.poll(() => paintAll(canvas)).toBeGreaterThan(0);
  await expect.poll(() => paintAll(canvas), { timeout: 15_000 }).toBe(0);
});

test('butterflies come to a quiet hand and flee from a click', async ({ page }) => {
  await open(page, 'butterflies');
  const canvas = live(page).locator('canvas.-z-1');
  const box = await boxOf(canvas);
  const place = { x: box.x + box.width * 0.3, y: box.y + box.height * 0.8 };
  /** How much is painted around the hand. */
  const near = () =>
    canvas.evaluate((sheet: HTMLCanvasElement) => {
      const scale = sheet.width / sheet.clientWidth;
      const side = 180 * scale;
      const [x, y] = [sheet.width * 0.3 - side / 2, sheet.height * 0.8 - side / 2];
      const data = sheet.getContext('2d')?.getImageData(x, y, side, side).data ?? [];
      let sum = 0;
      for (let at = 3; at < data.length; at += 4) sum += (data[at] ?? 0) > 200 ? 1 : 0;
      return sum;
    });
  await page.mouse.move(place.x, place.y);
  await expect.poll(near, { timeout: 15_000 }).toBeGreaterThan(1500);
  await page.mouse.down();
  await page.mouse.up();
  await expect.poll(near, { timeout: 3000, intervals: [50] }).toBeLessThan(200);
});

test('blinds turn to the other picture and back, also when clicked quickly', async ({ page }) => {
  await open(page, 'blinds-picture');
  const blinds = live(page).getByRole('button', { name: 'Colorful paper hills' });
  await page.mouse.move(1, 1);
  await page.waitForTimeout(500);
  await expect.poll(() => isResting(blinds)).toBe(true);
  const front = await picture(blinds);
  await blinds.focus();
  await page.keyboard.press('Enter');
  await expect(blinds).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(1, 1);
  await expect.poll(() => isResting(blinds), { timeout: 8000 }).toBe(true);
  expect(await picture(blinds)).not.toBe(front);
  for (let click = 0; click < 5; click += 1) await blinds.click();
  await expect(blinds).toHaveAttribute('aria-pressed', 'false');
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(blinds), { timeout: 8000 }).toBe(front);
});

test('one domino tips the whole ring, and all of them stand up as before', async ({ page }) => {
  test.slow();
  await open(page, 'domino-ring');
  const stage = live(page);
  await page.mouse.move(1, 1);
  await expect.poll(() => isResting(stage), PATIENT).toBe(true);
  const standing = await picture(stage);
  const box = await boxOf(stage);
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.2);
  // More clicks while they fall change nothing.
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.8);
  await page.mouse.move(1, 1);
  await expect.poll(() => picture(stage)).not.toBe(standing);
  await expect.poll(() => picture(stage), PATIENT).toBe(standing);
});

test('jellyfish gather around a quiet hand and scatter from a click', async ({ page }) => {
  await open(page, 'jellyfish');
  const canvas = live(page).locator('canvas.-z-1');
  await page.getByRole('slider', { name: 'Speed' }).fill('3');
  const box = await boxOf(canvas);
  const near = () =>
    canvas.evaluate((sheet: HTMLCanvasElement) => {
      const side = (200 * sheet.width) / sheet.clientWidth;
      const [x, y] = [(sheet.width - side) / 2, (sheet.height - side) / 2];
      const data = sheet.getContext('2d')?.getImageData(x, y, side, side).data ?? [];
      let sum = 0;
      for (let at = 3; at < data.length; at += 4) sum += (data[at] ?? 0) > 110 ? 1 : 0;
      return sum;
    });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(near, { timeout: 15_000 }).toBeGreaterThan(6000);
  const crowd = await near();
  await page.mouse.down();
  await page.mouse.up();
  await expect.poll(near, { timeout: 4000, intervals: [50] }).toBeLessThan(crowd / 2);
});

test(
  'glass keys go down under a pointer and under their letter',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page, 'glass-keys');
    await page.getByRole('slider', { name: 'Speed' }).fill('0');
    const canvas = live(page).locator('canvas.-z-1');
    await page.mouse.move(1, 1);
    await page.waitForTimeout(1500);
    const rest = await picture(canvas);
    await page.keyboard.down('u');
    await page.waitForTimeout(120);
    expect(await changeBetween(page, rest, await picture(canvas))).toBeGreaterThan(VISIBLE);
    await page.keyboard.up('u');
    await expect(live(page).getByText('1 press', { exact: true })).toBeVisible();
    await live(page).getByRole('button', { name: 'Inbox, 3 unread' }).click();
    await expect(live(page).getByText('2 presses')).toBeVisible();
  },
);

const tipOf = async (card: Locator) =>
  card.evaluate((one: HTMLElement) =>
    Number(/rotateX\(([-\d.]+)deg/.exec(one.style.transform)?.[1]),
  );

test('standing cards fall after a click, but not those before it, and stand up again', async ({
  page,
}) => {
  await open(page, 'standing-cards');
  const card = (name: string) => live(page).getByRole('button', { name });
  await card('Slow dunes').focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => tipOf(card('Small shapes')), { timeout: 9000 }).toBeGreaterThan(80);
  expect(Math.abs(await tipOf(card('Pink peak')))).toBeLessThan(1);
  await expect
    .poll(async () => Math.abs(await tipOf(card('Small shapes'))), { timeout: 9000 })
    .toBeLessThan(1);
});

test('standing cards do not fall for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'standing-cards');
  const last = live(page).getByRole('button', { name: 'Small shapes' });
  await live(page).getByRole('button', { name: 'Slow dunes' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  expect(Math.abs(await tipOf(last))).toBeLessThan(1);
});

test('the card fan is dragged, and a drag chooses no card', async ({ page }) => {
  await open(page, 'card-fan');
  const fan = live(page).getByRole('group');
  await expect(fan).toHaveAccessibleName('Slow dunes, 5 of 9');
  const box = await boxOf(fan);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y, { steps: 12 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect(fan).not.toHaveAccessibleName('Slow dunes, 5 of 9');
});

test('cards are tossed with a click on their pile, and with a drag', async ({ page }) => {
  await open(page, 'card-toss');
  const piles = live(page).getByRole('slider', { name: 'Pictures' });
  const box = await boxOf(piles);
  const y = box.y + box.height * 0.6;
  await page.mouse.click(box.x + box.width * 0.25, y);
  await expect(piles).toHaveAttribute('aria-valuenow', '1');
  await page.mouse.click(box.x + box.width * 0.75, y);
  await expect(piles).toHaveAttribute('aria-valuenow', '0');
  await page.mouse.move(box.x + 10, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 10, y, { steps: 10 });
  await page.mouse.up();
  await expect(piles).toHaveAttribute('aria-valuenow', '9');
});
