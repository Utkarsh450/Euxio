import { expect, test, type Page, slowFrames } from '../test';
import { biggestStep, boxOf, record } from '../record';

/* The ticket you tear, the picture you drop, two-factor login and the wave of dots. */
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('the whole QR code fits the smallest phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, 'two-factor');
  const card = await boxOf(live(page).locator('section').first());
  const code = await boxOf(live(page).getByRole('img', { name: /QR code/ }));
  expect(code.x).toBeGreaterThanOrEqual(card.x);
  expect(code.x + code.width).toBeLessThanOrEqual(card.x + card.width);
  // Smaller than this is hard to scan.
  expect(code.width).toBeGreaterThan(110);
});

test('a ticket opens under the hand, closes again, and comes off with a longer pull', async ({
  page,
}) => {
  await open(page, 'tear-ticket');
  const stub = live(page).locator('[data-stub]');
  await stub.scrollIntoViewIfNeeded();
  const start = await boxOf(stub);
  const ticketTop = (await boxOf(live(page).locator('section').first())).y;
  const [x, y] = [start.x + start.width - 30, start.y + 50];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 60, { steps: 10 });
  expect((await boxOf(stub)).height).toBeGreaterThan(start.height + 15);
  await page.mouse.up();
  await expect.poll(async () => (await boxOf(stub)).height).toBeCloseTo(start.height, 0);
  await expect(live(page).getByRole('button', { name: 'Tear off' })).toBeVisible();

  const samples = await record(stub, 'top', async () => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 170, { steps: 25 });
    await page.mouse.up();
  });
  expect(biggestStep(samples)).toBeLessThan(60);
  await expect(live(page).getByText('Boarded').first()).toBeVisible();
  await live(page).getByRole('button', { name: 'New ticket' }).press('Enter');
  // Measured from the ticket, because the page may have scrolled to the button.
  await expect
    .poll(async () => {
      const [ticket, back] = [
        await boxOf(live(page).locator('section').first()),
        await boxOf(stub),
      ];
      return back.y - ticket.y;
    })
    .toBeCloseTo(start.y - ticketTop, 0);
});

test('a picture arrives in time on a very slow machine', async ({ page }) => {
  await slowFrames(page, 3);
  await open(page, 'picture-drop');
  await live(page).getByRole('button', { name: 'Use Pink peak' }).press('Enter');
  const box = live(page).locator('[aria-busy]');
  await expect(box.getByRole('img', { name: 'Pink peak' })).toBeVisible();
  await expect(box).toHaveAttribute('aria-busy', 'false');
});

test('a picture arrives where it is dropped, and can be changed on its way', async ({ page }) => {
  await open(page, 'picture-drop');
  const box = live(page).locator('[aria-busy]');
  await box.scrollIntoViewIfNeeded();
  const pick = live(page).getByRole('button', { name: 'Use Soft star' });
  const [from, to] = [await boxOf(pick), await boxOf(box)];
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 60, { steps: 8 });
  await expect(live(page).getByText('Let go')).toBeVisible();
  await page.mouse.up();
  await page.waitForTimeout(300);
  await live(page).getByRole('button', { name: 'Use Pink peak' }).press('Enter');
  await expect(box.getByRole('img', { name: 'Pink peak' })).toBeVisible();
  // The canvas is empty again, so nothing lies over the picture.
  await expect
    .poll(() =>
      live(page)
        .locator('canvas')
        .evaluate((canvas) => {
          if (!(canvas instanceof HTMLCanvasElement)) return -1;
          const pen = canvas.getContext('2d');
          return pen?.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3];
        }),
    )
    .toBe(0);
  expect((await boxOf(pick)).x).toBeCloseTo(from.x, 0);

  await box.locator('input').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('no picture'),
  });
  await expect(live(page).getByRole('alert')).toContainText('not a picture');
  await live(page).getByRole('button', { name: 'Remove Cover' }).click();
  await expect(live(page).getByText('Drop a picture here')).toBeVisible();
});

test('two-factor goes from the QR code to on, only with the keyboard', async ({ page }) => {
  await open(page, 'two-factor');
  const card = live(page).locator('section').first();
  await live(page).getByRole('button', { name: 'I scanned it' }).press('Enter');
  const samples = await record(card, 'height', async () => {
    await page.waitForTimeout(100);
    await live(page).getByRole('button', { name: 'Back' }).press('Enter');
    await page.waitForTimeout(100);
    await live(page).getByRole('button', { name: 'I scanned it' }).press('Enter');
  });
  expect(biggestStep(samples.slice(3))).toBeLessThan(120);
  await expect(live(page).getByRole('textbox')).toBeFocused();
  await page.keyboard.type('482917', { delay: 30 });
  await expect(live(page).getByText('Checking')).toBeVisible();
  await expect(live(page).getByText('You’re all set')).toBeVisible();
  await expect(live(page).getByRole('button', { name: 'Turn off' })).not.toBeFocused();
});

test('a wave can start before the last one is over, and the last press counts', async ({
  page,
}) => {
  await open(page, 'dot-wave');
  const ready = live(page).getByRole('button', { name: 'Ship it' });
  const done = live(page).getByRole('button', { name: 'Roll back' });
  await ready.focus();
  await page.keyboard.press('Enter');
  await expect(done).toBeFocused();
  for (let i = 0; i < 4; i += 1) {
    await page.waitForTimeout(110);
    await page.keyboard.press('Enter');
  }
  await expect(done).toBeFocused();
  await expect(live(page).locator('[data-layer]')).toHaveCount(2);
  const canvas = live(page).locator('canvas').first();
  await expect
    .poll(() =>
      canvas.evaluate((element) => {
        if (!(element instanceof HTMLCanvasElement)) return -1;
        const pen = element.getContext('2d');
        const all = pen?.getImageData(0, 0, element.width, element.height).data;
        return all?.some((value) => value > 0) ? 1 : 0;
      }),
    )
    .toBe(0);
});
