import { expect, test, type Page } from '../test';

const live = (page: Page) => page.getByRole('region', { name: /, live$/ });

test('a live widget moves by itself, and rests when it is off the screen', async ({ page }) => {
  await page.goto('/components/recorder-pill/');
  const recorder = live(page);
  const lit = () => recorder.locator('[data-level]').first().innerHTML();
  const before = await lit();
  await expect.poll(lit).not.toBe(before);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(recorder).not.toBeInViewport();
  await page.waitForTimeout(400);
  const resting = await lit();
  await page.waitForTimeout(800);
  expect(await lit()).toBe(resting);
});

test('the tall slider follows the finger, and stretches only while you hold it', async ({
  page,
}) => {
  await page.goto('/components/control-center/');
  const slider = live(page).locator('[data-slider]');
  const input = page.getByRole('slider', { name: 'Volume' });
  await expect(slider).toBeVisible();
  const box = await slider.boundingBox();
  if (!box) throw new Error('No slider');
  const start = Number(await input.inputValue());
  const [x, y] = [box.x + box.width / 2, box.y + box.height * 0.75];
  await page.mouse.move(x, y);
  await page.mouse.down();
  expect(Number(await input.inputValue())).toBe(start);
  await page.mouse.move(x, y - box.height / 4, { steps: 6 });
  expect(Math.abs(Number(await input.inputValue()) - start - 25)).toBeLessThanOrEqual(1);
  await page.mouse.move(x, y - box.height * 1.5, { steps: 6 });
  await expect(input).toHaveValue('100');
  const stretched = await slider.boundingBox();
  expect(stretched?.height).toBeGreaterThan(box.height + 4);
  await page.mouse.up();
  await expect
    .poll(async () => Math.round((await slider.boundingBox())?.height ?? 0))
    .toBe(Math.round(box.height));
});

test(
  'the boarding pass can turn back halfway, without a jump',
  { tag: '@graphics' },
  async ({ page }) => {
    await page.goto('/components/boarding-widget/');
    const pass = live(page).getByRole('button', { name: /C07/ });
    await pass.waitFor();
    const turns = await live(page)
      .locator('[data-card]')
      .evaluate(async (card) => {
        const seen: { at: number; turn: number }[] = [];
        const button = card.closest('button');
        const start = performance.now();
        let clicks = 0;
        while (performance.now() - start < 1200) {
          const time = performance.now() - start;
          if (clicks === 0 || (clicks === 1 && time > 130)) {
            button?.click();
            clicks += 1;
          }
          await new Promise((done) => requestAnimationFrame(done));
          const { m11 } = new DOMMatrix(getComputedStyle(card).transform);
          seen.push({ at: performance.now(), turn: m11 });
        }
        return seen;
      });
    // The change in a sixtieth of a second, so a frame that a busy computer left out is no jump.
    const steps = turns.slice(1).map(({ at, turn }, index) => {
      const before = turns[index] ?? { at, turn };
      return Math.abs(turn - before.turn) / Math.max(1, (at - before.at) / (1000 / 60));
    });
    expect(Math.min(...turns.map(({ turn }) => turn))).toBeLessThan(0.98);
    expect(Math.max(...steps)).toBeLessThan(0.75);
    expect(turns.at(-1)?.turn).toBeCloseTo(1, 1);
  },
);

test('a widget page lists the other widgets, and changes its color', async ({ page }) => {
  await page.goto('/components/water-widget/?show=widgets');
  const nav = page.getByRole('navigation', { name: 'Library' });
  await expect(nav.getByRole('link', { name: 'Water widget' })).toBeInViewport();
  await expect(nav.getByRole('link', { name: /^Dock/ })).toHaveCount(0);
  const widget = live(page).getByRole('article');
  const color = () => widget.evaluate((element) => getComputedStyle(element).backgroundColor);
  const ink = await color();
  await page.getByRole('radio', { name: 'White' }).check();
  await expect.poll(color).not.toBe(ink);
  await live(page)
    .getByRole('button', { name: /Water today/ })
    .click();
  await expect(widget).toContainText('1.5');
});
