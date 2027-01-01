import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { biggestStep, boxOf, record } from '../record';
import { showTheme } from '../show-theme';

/* The bent wall, and the cards that protect an account and pause a plan. */
const live = (page: Page) => page.getByRole('region', { name: /, live$/ });
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('the wall follows the hand, glides on, and a drag opens nothing', async ({ page }) => {
  await open(page, 'bent-wall');
  const tile = live(page).locator('[data-tile]').nth(6);
  const box = await boxOf(tile);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const samples = await record(tile, 'left', async () => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y - 20, { steps: 10 });
    await page.mouse.up();
  });
  expect((await boxOf(tile)).x).toBeLessThan(box.x - 40);
  expect(biggestStep(samples)).toBeLessThan(40);
  await expect(live(page).getByRole('button', { name: /^Close/ })).toHaveCount(0);
});

test('a tile of the wall opens in the middle, can be used, and goes back', async ({ page }) => {
  await open(page, 'bent-wall');
  await live(page).getByRole('button', { name: 'Open Counter' }).focus();
  await page.keyboard.press('Enter');
  const tile = live(page).locator('[data-tile][data-open]');
  const stage = await boxOf(live(page));
  await expect
    .poll(async () => {
      const box = await tile.boundingBox();
      return Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - stage.x - stage.width / 2);
    })
    .toBeLessThan(3);
  await tile.getByRole('button', { name: /Add one/ }).click();
  await expect(tile.getByRole('button', { name: '4 Add one' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(live(page).getByRole('button', { name: 'Open Counter' })).toBeFocused();
});

test('the plan card changes its height without a jump', async ({ page }) => {
  await open(page, 'pause-plan');
  const samples = await record(live(page).locator('section'), 'height', async () => {
    for (const name of ['Pause membership', 'Keep plan', 'Pause membership']) {
      await live(page).getByRole('button', { name }).press('Enter');
      await page.waitForTimeout(120);
    }
  });
  expect(biggestStep(samples)).toBeLessThan(45);
  await live(page).getByRole('radio', { name: '3 months' }).press('Space');
  await expect(live(page).getByText('Apr 14')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`they are all readable in ${colorScheme} mode and fit a phone`, async ({ page }) => {
    test.slow();
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, 'bent-wall');
    for (const slug of [
      'bent-wall',
      'security-check',
      'pause-plan',
      'voice-threads',
      'sun-slider',
      'living-globe',
      'rope-flow',
      'cited-answer',
      'agent-context',
      'agent-memory',
      'agent-budget',
      'agent-map',
      'agent-connections',
      'live-runs',
      'tear-ticket',
      'picture-drop',
      'two-factor',
      'dot-wave',
    ]) {
      await page.goto(`/components/${slug}/`);
      const start = live(page).getByRole('button', { name: /^(Sign out|Pause membership)/ });
      if ((await start.count()) > 0) await start.first().click();
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations, slug).toEqual([]);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide, slug).toBe(375);
    }
  });
}

test('the sun follows the finger, and the arrow keys', async ({ page }) => {
  await open(page, 'sun-slider');
  const slider = live(page).getByRole('slider');
  const box = await boxOf(slider);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const noon = await slider.inputValue();
  expect(Math.abs(Number(noon) - 720)).toBeLessThan(40);
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue(String(Number(noon) + 5));
});

test('the earth turns with the hand, and shows a city that was chosen', async ({ page }) => {
  await open(page, 'living-globe');
  await page.getByRole('slider', { name: 'Speed' }).fill('0');
  const globe = live(page).getByRole('region', { name: 'Orders in the last hour' });
  const city = (name: string) => live(page).locator('[data-place]').filter({ hasText: name });
  await live(page).getByRole('button', { name: /Tokyo/ }).focus();
  await page.keyboard.press('Enter');
  await expect(city('Tokyo')).toHaveCSS('opacity', '1');
  const box = await boxOf(globe);
  const middle = box.x + box.width / 2;
  await expect
    .poll(async () => Math.abs(((await city('Tokyo').boundingBox())?.x ?? 0) - middle))
    .toBeLessThan(6);
  // New York is on the other side.
  await expect(city('New York')).toHaveCSS('opacity', '0');
  await page.mouse.move(middle - 60, box.y + box.height * 0.8);
  await page.mouse.down();
  await page.mouse.move(middle + 20, box.y + box.height * 0.8, { steps: 8 });
  await page.mouse.up();
  expect((await boxOf(city('Tokyo'))).x).toBeGreaterThan(middle + 30);
});

test('a card of the rope flow moves with the hand and the keys, and its rope comes along', async ({
  page,
}) => {
  await open(page, 'rope-flow');
  await live(page).getByRole('button', { name: 'Stop Rope flow demo' }).click();
  const card = live(page).locator('[data-step="sort"] button');
  const box = await boxOf(card);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 50, y + 30, { steps: 8 });
  await expect.poll(async () => (await boxOf(card)).x).toBeCloseTo(box.x + 50, -0.5);
  await page.mouse.up();
  const before = await boxOf(card);
  await card.press('ArrowUp');
  await expect.poll(async () => (await boxOf(card)).y).toBeLessThan(before.y - 5);
});

test('the threads go from one state to the next', async ({ page }) => {
  await open(page, 'voice-threads');
  await expect(live(page).getByRole('status')).toHaveText('Listening');
  await live(page)
    .getByRole('button', { name: /next state/ })
    .press('Enter');
  await expect(live(page).getByRole('status')).toHaveText('Thinking');
});

test('a line of the memory keeps its place while it is corrected', async ({ page }) => {
  await open(page, 'agent-memory');
  const line = live(page).getByRole('button', { name: /^Prices are/ });
  const before = await boxOf(line);
  await line.press('Enter');
  const field = live(page).getByRole('textbox', { name: 'Correct this' });
  const now = await boxOf(field);
  expect(Math.abs(now.y - before.y)).toBeLessThan(1.5);
  expect(Math.abs(now.height - before.height)).toBeLessThan(1.5);
  await page.keyboard.type(', always');
  await page.keyboard.press('Enter');
  await expect(live(page).getByRole('button', { name: /^Prices.*always$/ })).toBeFocused();
});

test('a run stops at its budget, and goes on with a higher one', async ({ page }) => {
  await open(page, 'agent-budget');
  await expect(live(page).getByText('Stopped at the limit of $10.')).toBeVisible({
    timeout: 20_000,
  });
  await live(page).getByRole('button', { name: 'Raise to $15' }).press('Enter');
  await expect(live(page).getByText(/^Stopped/)).toHaveCount(0);
  await expect(live(page).getByText('of $15')).toBeVisible();
});

test('the lines of the agent map end at the cards, also on a phone', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/components/agent-map/');
    const map = live(page).locator('section');
    await expect(map.locator('path[data-lit]')).toHaveCount(2);
    const far = await map.evaluate((card) => {
      const path = card.querySelector('path[data-lit]');
      const node = card.querySelector('[data-node="scout"]');
      if (!(path instanceof SVGPathElement) || !node) throw new Error('Nothing to measure');
      const end = path
        .getPointAtLength(path.getTotalLength())
        .matrixTransform(path.getScreenCTM() ?? undefined);
      return Math.abs(end.x - node.getBoundingClientRect().left);
    });
    expect(far).toBeLessThan(2);
  }
});

test('a server connects, and its pixels gather into a check', async ({ page }) => {
  await open(page, 'agent-connections');
  const mark = live(page)
    .getByRole('listitem')
    .filter({ hasText: 'Calendar' })
    .locator('svg[viewBox="0 0 19 19"]');
  await expect(live(page).getByText('3 of 5 on')).toBeVisible();
  await live(page).getByRole('switch', { name: 'Calendar' }).press('Space');
  await expect(live(page).getByText('Connecting…', { exact: true })).toBeVisible();
  await expect(live(page).getByText('4 of 5 on')).toBeVisible();
  await expect(mark).toHaveCSS('fill', 'rgb(18, 161, 80)');
  await expect(mark.locator('rect').nth(4)).toHaveCSS('opacity', '1');
});

test('a run that hangs is called stuck', async ({ page }) => {
  await open(page, 'live-runs');
  await page.getByRole('checkbox', { name: /gets stuck/ }).check({ force: true });
  await expect(live(page).getByText('Nothing has happened for a while')).toBeVisible();
});
