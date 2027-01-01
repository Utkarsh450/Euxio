import { AxeBuilder } from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { boxOf } from '../record';
import { showTheme } from '../show-theme';
import { expect, test } from '../test';

/* The burning picture and the swarm of grains. */
const all = ['burn-away', 'shape-swarm'];
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await expect(live(page).locator('canvas').first()).toBeAttached();
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.mouse.move(2, 2);
}
/** The middle of the stage. */
async function picture(target: Locator) {
  const { x, y, width, height } = await boxOf(target);
  const clip = { x: x + width / 3, y: y + height / 5, width: width / 3, height: height * 0.6 };
  return (await target.page().screenshot({ clip })).toString('base64');
}

test('fire changes the picture, also from the keyboard', { tag: '@graphics' }, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page, 'burn-away');
  const shown = live(page).getByRole('img');
  // Once the effect is ready, the normal picture is only there for screen readers.
  await expect(shown).toHaveClass(/opacity-0/);
  await expect(live(page).locator('[data-plain]')).toHaveCount(0);
  const first = await shown.getAttribute('alt');
  const before = await picture(live(page));

  const next = live(page).getByRole('button', { name: 'Next picture' });
  await next.click({ position: { x: 90, y: 90 } });
  await page.waitForTimeout(600);
  expect(await picture(live(page))).not.toBe(before);
  // Pressing again on the way does not skip one.
  await next.click();
  await expect(shown).not.toHaveAttribute('alt', first ?? '');
  const second = await shown.getAttribute('alt');
  await page.waitForTimeout(1900);
  await expect(shown).toHaveAttribute('alt', second ?? '');
  await next.press('Enter');
  await expect(shown).not.toHaveAttribute('alt', second ?? '');
  expect(errors).toEqual([]);
});

test('the picture just changes for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'burn-away');
  const shown = live(page).getByRole('img');
  const first = await shown.getAttribute('alt');
  await live(page).getByRole('button', { name: 'Next picture' }).click();
  await expect(shown).not.toHaveAttribute('alt', first ?? '', { timeout: 500 });
  await page.waitForTimeout(500);
  const still = await picture(live(page));
  await page.waitForTimeout(400);
  expect(await picture(live(page))).toBe(still);
});

test(
  'the swarm builds another shape, and scatters when it is pressed',
  { tag: '@graphics' },
  async ({ page }) => {
    await open(page, 'shape-swarm');
    await expect(live(page).getByRole('img', { name: 'A planet of glowing grains' })).toBeVisible();
    const planet = await picture(live(page));
    await page.getByRole('combobox', { name: /Shape/ }).selectOption('heart');
    await expect(live(page).getByRole('img', { name: 'A heart of glowing grains' })).toBeVisible();
    await page.waitForTimeout(1500);
    const heart = await picture(live(page));
    expect(heart).not.toBe(planet);
    const { x, y, width, height } = await boxOf(live(page));
    await page.mouse.click(x + width / 2, y + height / 2);
    await page.waitForTimeout(250);
    expect(await picture(live(page))).not.toBe(heart);
  },
);

test('the swarm stands still for people who prefer less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'shape-swarm');
  await page.waitForTimeout(600);
  const still = await picture(live(page));
  await page.waitForTimeout(400);
  expect(await picture(live(page))).toBe(still);
});

test('nothing is drawn while nothing burns', { tag: '@graphics' }, async ({ page }) => {
  await page.addInitScript(() => {
    // oxlint-disable-next-line typescript/unbound-method -- it is called with its own canvas below
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    Object.assign(window, { drawn: 0 });
    WebGL2RenderingContext.prototype.drawArrays = function count(...how) {
      if (
        this.canvas instanceof HTMLCanvasElement &&
        this.canvas.closest('[aria-label$=", live"]')
      ) {
        Object.assign(window, { drawn: Number(Reflect.get(window, 'drawn')) + 1 });
      }
      draw.apply(this, how);
    };
  });
  const drawn = async () => page.evaluate(() => Number(Reflect.get(window, 'drawn')));
  await open(page, 'burn-away');
  await expect(live(page).getByRole('img')).toHaveClass(/opacity-0/);
  await page.waitForTimeout(2500);
  const rest = await drawn();
  await page.waitForTimeout(800);
  expect(await drawn()).toBe(rest);
  await live(page).getByRole('button', { name: 'Next picture' }).click();
  await expect.poll(drawn).toBeGreaterThan(rest + 20);
});

for (const theme of ['light', 'dark'] as const) {
  test(
    `every grain is as solid as it is bright in ${theme} mode`,
    { tag: '@graphics' },
    async ({ page }) => {
      // Some graphics cards show nothing of a color that is brighter than its alpha. A test browser does.
      await showTheme(page, theme);
      await open(page, 'shape-swarm');
      await page.waitForTimeout(500);
      const { drawn, tooBright } = await live(page)
        .locator('canvas')
        .evaluate(async (canvas: HTMLCanvasElement) => {
          const gl = canvas.getContext('webgl2');
          const pixels = new Uint8Array(canvas.width * canvas.height * 4);
          const found = { drawn: 0, tooBright: 0 };
          // The drawing is only there until the end of a frame, so a few frames are tried.
          for (let frame = 0; frame < 10 && found.drawn === 0; frame += 1) {
            await new Promise((done) => requestAnimationFrame(done));
            gl?.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            for (let at = 0; at < pixels.length; at += 4) {
              const [red = 0, green = 0, blue = 0, alpha = 0] = pixels.subarray(at, at + 4);
              const bright = Math.max(red, green, blue);
              if (bright > 0) found.drawn += 1;
              if (bright > alpha + 2) found.tooBright += 1;
            }
          }
          return found;
        });
      expect(drawn).toBeGreaterThan(1000);
      expect(tooBright).toBe(0);
    },
  );
}

for (const theme of ['light', 'dark'] as const) {
  test(`all of them are accessible and fit a phone in ${theme} mode`, async ({ page }) => {
    await showTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 760 });
    for (const slug of all) {
      await page.goto(`/components/${slug}/`);
      await expect(live(page).locator('canvas').first()).toBeAttached();
      const { violations } = await new AxeBuilder({ page })
        .include('[aria-label$=", live"]')
        .analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBeLessThanOrEqual(375);
    }
  });
}
