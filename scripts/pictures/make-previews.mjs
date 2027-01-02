/* Takes a picture of every live component on top of our artwork, in light and dark. Start `pnpm dev` first.
   Usage: pnpm previews [address] [component…] */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { readMetas } from '../build/registry/read-metas.ts';

const address = process.argv[2] ?? 'http://localhost:5180';
const metas = await readMetas();
/** These fill the card themselves, so they need no artwork behind them. */
const backgrounds = new Set(metas.filter(({ preview }) => preview?.plain).map(({ slug }) => slug));
/** Name some components to photograph only those. */
const only = process.argv.slice(3);
const size = { width: 340, height: 255 };
await mkdir('public/previews', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });

/** Chrome itself writes the WebP, so no other program is needed. */
const packer = await browser.newPage();
async function save(page, name, clip) {
  const png = await page.screenshot({ type: 'png', clip });
  const webp = await packer.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', 0.8).split(',')[1];
  }, png.toString('base64'));
  await writeFile(`public/previews/${name}.webp`, Buffer.from(webp, 'base64'));
}

/** A page of somebody who chose this theme. */
async function openPage(mode, options) {
  const page = await browser.newPage(options);
  const saved = JSON.stringify({ state: { mode }, version: 0 });
  await page.addInitScript((theme) => localStorage.setItem('site-theme', theme), saved);
  return page;
}

/** The artwork as addresses the page can show directly. */
async function artwork(theme) {
  const folder = new URL(`preview-art/${theme}/`, import.meta.url);
  const names = (await readdir(folder)).filter((name) => name.endsWith('.jpg')).toSorted();
  return Promise.all(
    names.map(async (name) => {
      const file = await readFile(new URL(name, folder));
      return `data:image/jpeg;base64,${file.toString('base64')}`;
    }),
  );
}

/** These are not shown on the home page. */
const notOnHome = [
  'pin-notes',
  'color-loupe',
  'type-lens',
  'agent-approval',
  'agent-tool-call',
  'agent-plan',
  'agent-map',
  'agent-connections',
  'live-runs',
  'cited-answer',
  'agent-context',
  'agent-memory',
  'agent-budget',
  'agent-diff',
  'agent-composer',
  'agent-fleet',
  'security-check',
  'pause-plan',
  'sun-slider',
];

/** Widgets are photographed on their own page, where they stand large and alone. */
async function widgets(colorScheme, art) {
  const clip = { width: 560, height: 420 };
  const page = await openPage(colorScheme, {
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: (2 * size.width) / clip.width,
    reducedMotion: 'reduce',
  });
  await page.goto(address);
  const onHome = await page
    .locator('#widgets li[id]')
    .evaluateAll((tiles) => tiles.map(({ id }) => id));
  const slugs = [...onHome, ...notOnHome];
  for (const [index, slug] of slugs.entries()) {
    if (only.length > 0 && !only.includes(slug)) continue;
    await page.goto(`${address}/components/${slug}`);
    const stage = page.getByRole('region', { name: /, live$/ });
    await stage.locator('article, section, form, input').first().waitFor();
    await page.addStyleTag({
      content: `header, [aria-labelledby="cookie-title"], [data-backdrop]::before { visibility: hidden !important }`,
    });
    await stage.evaluate(
      async (frame, src) => {
        // White cards with loose text between them have a plain background of their own.
        if (frame.querySelector('[data-soft="true"]')) return;
        const image = new Image();
        image.src = src;
        await image.decode();
        for (const layer of frame.querySelectorAll('.bg-background')) {
          layer.style.background = 'none';
        }
        frame.style.background = `url(${src}) center / cover`;
      },
      art[index % art.length],
    );
    await page.waitForTimeout(500);
    const box = await stage.boundingBox();
    if (!box) throw new Error(`${slug} is not visible`);
    const height = Math.min(clip.height, box.height - 4);
    await save(page, `${slug}-${colorScheme}`, {
      x: box.x + (box.width - clip.width) / 2,
      y: box.y + (box.height - height) / 2,
      width: clip.width,
      height,
    });
  }
  await page.close();
}

/** These are about their movement, so they are caught in the act, on an empty page. */
const moving = Object.fromEntries(
  metas.flatMap(({ slug, preview }) =>
    preview?.at ? [[slug, [...preview.at, preview.action]]] : [],
  ),
);
/** Wide ones are shown smaller, so nothing is cut off at the sides. */
const shrink = (zoom) => async (_page, stage) => {
  await stage
    .locator('[class*="max-w-"]')
    .first()
    .evaluate((box, scale) => {
      box.style.zoom = scale;
    }, zoom);
};
/** What has to be done first to see what these are about. */
const scenes = {
  async 'dust-away'(page, stage) {
    await stage.getByRole('button', { name: 'Delete Tulip field.jpg' }).click();
  },
  async 'node-editor'(page, stage) {
    await stage.getByRole('button', { name: /^Play/ }).click();
    await page.waitForTimeout(2500);
  },
  async 'split-bill'(page, stage) {
    await stage.getByRole('button', { name: 'Print bill' }).click();
    await page.waitForTimeout(2600);
  },
  async 'seesaw-switch'(page, stage) {
    // Night in the dark, and day in the light.
    const isDark = await page.evaluate(() => document.documentElement.dataset.theme === 'dark');
    if (isDark) await stage.getByRole('switch').click();
    await page.waitForTimeout(1200);
  },
  async 'voice-beads'(page, stage) {
    await stage.getByRole('button', { name: 'Go on to thinking' }).click();
    await page.waitForTimeout(450);
  },
  async 'catch-chart'(page, stage) {
    const box = await stage.locator('canvas').first().boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x + box.width * 0.3, y);
    await page.mouse.down();
    for (let i = 1; i <= 24; i += 1) {
      const angle = (i / 24) * Math.PI * 1.8;
      await page.mouse.move(
        x + Math.cos(angle) * box.width * 0.3,
        y + Math.sin(angle) * box.height * 0.3,
      );
    }
  },
  'bento-grid': shrink(0.86),
  'pricing-cards': shrink(0.8),
  'comparison-table': shrink(0.88),
  'particle-countdown': shrink(0.82),
  async 'voice-field'(page, stage) {
    await stage.getByText('bakery').waitFor();
    await page.waitForTimeout(450);
  },
  async 'tear-ticket'(page, stage) {
    const box = await stage.locator('[data-stub]').boundingBox();
    await page.mouse.move(box.x + box.width - 30, box.y + 50);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 26, box.y + 92, { steps: 8 });
  },
  async 'picture-drop'(page, stage) {
    await stage.getByRole('button', { name: 'Use Slow dunes' }).click();
    await page.waitForTimeout(2600);
    await stage.getByRole('button', { name: 'Use Tulip field' }).click();
    await page.waitForTimeout(80);
  },
  async 'scroll-words'(page, stage) {
    await stage.locator('section').evaluate((box) => box.scrollTo(0, box.scrollHeight * 0.16));
  },
  async timeline(page, stage) {
    await stage.locator('section').evaluate((box) => box.scrollTo(0, 90));
    await page.waitForTimeout(700);
  },
  async 'scroll-stack'(page, stage) {
    await stage.locator('section').evaluate((box) => box.scrollTo(0, 560));
  },
  async 'flood-button'(page, stage) {
    const box = await stage.getByRole('button', { name: 'Get started' }).boundingBox();
    await page.mouse.move(box.x + 12, box.y - 10);
    await page.mouse.move(box.x + 14, box.y + 20);
  },
  async 'peel-sticker'(page, stage) {
    const box = await stage.getByRole('button', { name: 'Peel off the sticker' }).boundingBox();
    const [x, y] = [box.x + box.width - 5, box.y + box.height - 5];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 130, y - 80, { steps: 10 });
  },
  async 'picture-trail'(page, stage) {
    const box = await stage.boundingBox();
    for (let i = 0; i <= 30; i += 1) {
      await page.mouse.move(
        box.x + box.width / 2 - 260 + i * 17,
        box.y + box.height / 2 + Math.sin(i / 5) * 90,
      );
      await page.waitForTimeout(16);
    }
  },
  async 'dot-wave'(page, stage) {
    await stage.getByRole('button', { name: 'Ship it' }).click();
  },
};
async function inMotion(colorScheme) {
  const clip = { width: 640, height: 480 };
  const page = await openPage(colorScheme, {
    viewport: { width: 1280, height: 1000 },
    deviceScaleFactor: (2 * size.width) / clip.width,
  });
  for (const [slug, [across, down, action]] of Object.entries(moving)) {
    if (only.length > 0 && !only.includes(slug)) continue;
    await page.goto(`${address}/components/${slug}`);
    const stage = page.getByRole('region', { name: /, live$/ });
    await stage
      .locator(
        'canvas, [data-letter], [data-tile], [data-echo], [data-jelly], [data-neon], [data-card], [data-floor], [data-stub], button, [data-trail], [class*=perspective]',
      )
      .first()
      .waitFor({ state: 'attached' });
    await page.addStyleTag({
      content:
        'header, [aria-labelledby="cookie-title"], [data-backdrop]::before { visibility: hidden !important }',
    });
    await page.waitForTimeout(1800);
    const box = await stage.boundingBox();
    if (!box) throw new Error(`${slug} is not visible`);
    const x = box.x + box.width * across;
    const y = box.y + box.height * down;
    await page.mouse.move(x - 8, y);
    await page.mouse.move(x, y, { steps: 3 });
    if (action === 'wipe') {
      await page.mouse.move(x + 260, y + 30, { steps: 12 });
      await page.mouse.move(x + 40, y + 90, { steps: 12 });
    } else if (action === 'burst') {
      // Three rockets, so one is large, one is fresh and one is on its way.
      await page.mouse.click(x, y);
      await page.waitForTimeout(250);
      await page.mouse.click(x + 250, y + 40);
      await page.waitForTimeout(150);
      await page.mouse.click(x + 100, y + 260);
    } else if (action) await page.mouse.down();
    if (action === 'tap' || action === 'topple') await page.mouse.up();
    if (action === 'unzip') await page.mouse.move(x, y + box.height * 0.62, { steps: 12 });
    if (action === 'pull') await page.mouse.move(x, y - 110, { steps: 6 });
    await scenes[slug]?.(page, stage);
    await page.waitForTimeout(
      slug === 'burn-away'
        ? 700
        : ({ topple: 1000, tap: 420, burst: 820, hold: 1100 }[action] ??
            {
              'flood-button': 70,
              'dust-away': 330,
              'picture-trail': 0,
              'pixel-swap': 60,
              'dot-wave': 130,
              'picture-drop': 380,
            }[slug] ??
            600),
    );
    const height = Math.min(clip.height, box.height - 4);
    const width = ['letter-pit', 'sequin-wall', 'scroll-words', 'picture-strip'].includes(slug)
      ? box.width - 4
      : clip.width;
    await save(page, `${slug}-${colorScheme}`, {
      x: box.x + (box.width - width) / 2,
      y: box.y + (box.height - height) / 2,
      width,
      height,
    });
    if (['hold', 'pull', 'unzip'].includes(action) || scenes[slug]) await page.mouse.up();
  }
  await page.close();
}

for (const colorScheme of ['light', 'dark']) {
  const art = await artwork(colorScheme);
  let next = 0;
  const page = await openPage(colorScheme, {
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  {
    await page.goto(address);
    await page.locator('#showcase li[id]').first().waitFor();
    await page.addStyleTag({
      content:
        'header, [aria-labelledby="cookie-title"], button[aria-label$=" settings"], button[aria-label$=" demo"] { visibility: hidden !important }',
    });
    await page.waitForTimeout(700);
    for (const card of await page.locator('#showcase li[id]').all()) {
      const slug = await card.getAttribute('id');
      const picture = art[next++ % art.length];
      if (only.length > 0 && !only.includes(slug)) continue;
      await card.scrollIntoViewIfNeeded();
      const box = await card.locator('> div').first().boundingBox();
      if (!box) throw new Error(`${slug} is not visible`);
      if (!backgrounds.has(slug))
        await card
          .locator('> div .h-full.border')
          .first()
          .evaluate(async (stage, src) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            stage.style.background = `url(${src}) center / cover`;
          }, picture);
      // Wide components need the whole card. The rest look better a little closer.
      const content = await card.locator('> div .h-full.border > *').first().boundingBox();
      const width = content && content.width > size.width ? box.width - 4 : size.width;
      const height = Math.min((width * size.height) / size.width, box.height - 4);
      await save(page, `${slug}-${colorScheme}`, {
        x: box.x + (box.width - width) / 2,
        y: box.y + (box.height - height) / 2,
        width,
        height,
      });
    }
  }
  await page.close();
  await widgets(colorScheme, art);
  await inMotion(colorScheme);
}
await browser.close();
