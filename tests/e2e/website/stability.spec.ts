import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { counts } from '../counts';
import { LIVE, openCard } from '../open-card';
import { biggestStep, boxOf, record } from '../record';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

const scrollTop = (page: Page) => page.evaluate(() => window.scrollY);

test('image compare catches up with the pointer instead of jumping to it', async ({ page }) => {
  const card = await openCard(page, 'image-compare');
  const picture = page.getByAltText('The same artwork in color');
  const box = await boxOf(picture);
  const y = box.y + box.height / 2;
  const samples = await record(card.locator('.w-0\\.5'), 'left', async () => {
    await page.mouse.move(box.x + 12, y);
    await page.mouse.down();
    for (let step = 1; step <= 6; step += 1) await page.mouse.move(box.x + 12 + step, y);
    await page.mouse.up();
  });
  expect(biggestStep(samples)).toBeLessThan(box.width * 0.2);
  await expect(card.getByRole('slider')).toHaveValue(String(Math.round((18 / box.width) * 100)));
});

test('create menu turns around halfway without a jump', async ({ page }) => {
  const card = await openCard(page, 'create-menu');
  const trigger = card.getByRole('button', { name: 'Create', exact: true });
  await trigger.click();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const menu = card.locator('[role=menu]');
  const samples = await record(menu, 'clipBottom', async () => {
    for (let turn = 0; turn < 4; turn += 1) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(90);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(70);
    }
    await page.keyboard.press('Enter');
  });
  expect(biggestStep(samples)).toBeLessThan(45);
  await expect(card.getByRole('menuitem', { name: 'Page' })).toBeFocused();
});

test('assignee button changes size smoothly, down to nobody and back', async ({ page }) => {
  const card = await openCard(page, 'assignee-picker');
  const trigger = card.getByRole('button', { name: /^Assignees/ });
  await trigger.click();
  const samples = await record(trigger, 'width', async () => {
    for (const name of ['Mina', 'Theo', 'Aiko', 'Ravi', 'Mina', 'Ravi', 'Ravi', 'Mina']) {
      await card.locator('label', { hasText: name }).click();
      await page.waitForTimeout(110);
    }
  });
  // The spring itself peaks near 10. The rest is room for uneven frames; a snap measured 56.
  expect(biggestStep(samples)).toBeLessThan(20);
  await expect(trigger).toHaveAccessibleName('Assignees: nobody');
});

test('search keeps its round shape while closing, and its popup grows smoothly', async ({
  page,
}) => {
  const card = await openCard(page, 'expanding-search');
  const open = card.getByRole('button', { name: 'Search pages' });
  const field = card.locator('.rounded-full', { has: page.getByRole('combobox') }).first();
  const widths = await record(field, 'width', async () => {
    await open.click();
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
  });
  expect(Math.min(...widths.map(([, width]) => width))).toBeGreaterThan(47.5);

  await open.click();
  await page.keyboard.type('de');
  const popup = card.locator('.shadow-lg');
  await popup.waitFor();
  const heights = await record(popup, 'height', async () => {
    await expect(card.getByRole('option')).toHaveCount(3);
    await page.keyboard.type('p');
    await expect(card.getByRole('option')).toHaveCount(1);
    await page.keyboard.type('zz');
    await expect(card.getByText('No results for').first()).toBeVisible();
  });
  expect(biggestStep(heights)).toBeLessThan(35);
});

test('the time does not shift sideways between 9 and 10', async ({ page }) => {
  const card = await openCard(page, 'time-scrubber');
  const slider = card.getByRole('slider', { name: 'Meeting time' });
  await slider.focus();
  const clock = card.locator('.text-3xl');
  const colon = clock.getByText(':', { exact: true }).last();
  const samples = await record(colon, 'left', async () => {
    for (let press = 0; press < 6; press += 1) await page.keyboard.press('ArrowRight');
  });
  const places = samples.map(([, left]) => left);
  expect(Math.max(...places) - Math.min(...places)).toBeLessThan(1);
});

test('a long checklist keeps its field in view and never moves the page', async ({ page }) => {
  const card = await openCard(page, 'checklist');
  const field = card.getByRole('textbox', { name: 'Add an item' });
  await field.click();
  const before = await scrollTop(page);
  for (let item = 1; item <= 9; item += 1) {
    await page.keyboard.type(`Task ${item}`);
    await page.keyboard.press('Enter');
  }
  await page.waitForTimeout(600);
  await expect(card.getByText('Task 9', { exact: true })).toBeInViewport({ ratio: 0.9 });
  await expect(field).toBeInViewport({ ratio: 0.99 });
  await card.getByText('Task 9', { exact: true }).click();
  await expect(card.getByText('2 of 12 done')).toBeVisible();
  expect(await scrollTop(page)).toBe(before);
});

test('usage meter keeps its number while the pointer crosses the gaps', async ({ page }) => {
  const card = await openCard(page, 'usage-meter');
  const chat = await boxOf(card.getByRole('button', { name: /^Chat/ }));
  const files = await boxOf(card.getByRole('button', { name: /^Files/ }));
  const y = chat.y + chat.height / 2;
  await page.mouse.move(chat.x + chat.width / 2, y);
  await expect(card.getByText('of 200K')).toHaveCount(0);
  await page.mouse.move((chat.x + chat.width + files.x) / 2, y);
  await page.waitForTimeout(100);
  await expect(card.getByText('of 200K')).toHaveCount(0);
  await page.mouse.move(chat.x, chat.y - 200);
  await expect(card.getByText('of 200K')).toBeVisible();
});

test('fast scrubbing never piles up digits', async ({ page }) => {
  const card = await openCard(page, 'time-scrubber');
  const ruler = await boxOf(card.locator('[data-ruler]'));
  const digits = card.locator('.text-3xl .will-change-transform');
  const y = ruler.y + ruler.height / 2;
  await page.mouse.move(ruler.x + 160, y);
  await page.mouse.down();
  for (let step = 0; step < 60; step += 1) {
    await page.mouse.move(ruler.x + 160 + Math.sin(step / 3) * 140, y);
    if (step % 10 === 0) expect(await digits.count()).toBeLessThanOrEqual(4);
  }
  await page.mouse.up();
  await page.waitForTimeout(900);
  // What people see, what is announced and the value all agree in the end.
  const value = Number(await card.getByRole('slider', { name: 'Meeting time' }).inputValue());
  const hour = Math.floor(value / 60) % 12 || 12;
  const clock = `${hour}:${String(value % 60).padStart(2, '0')}`;
  await expect(card.locator('.text-3xl .sr-only')).toHaveText(clock);
});

test('five quick clicks end in the state of the last one', async ({ page }) => {
  const picker = (await openCard(page, 'assignee-picker')).getByRole('button', {
    name: /^Assignees/,
  });
  for (let click = 0; click < 5; click += 1) await picker.click({ delay: 0 });
  await page.waitForTimeout(500);
  await expect(picker).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(LIVE).getByRole('group')).toHaveCSS('opacity', '1');

  const meter = await openCard(page, 'usage-meter');
  const action = meter.getByRole('button', { name: /^(Compact|Undo)$/ });
  for (let click = 0; click < 5; click += 1) await action.click({ delay: 0 });
  await expect(meter.getByText('114.7K left')).toBeVisible();
});

test('voice note opens once, on the press, and its wave and playback glide', async ({ page }) => {
  const card = await openCard(page, 'voice-note');
  await page.getByRole('checkbox', { name: 'Use a sample sound' }).check();
  const pill = card.locator('.rounded-full', { has: page.locator('[data-voice-note-focus]') });
  await card.getByRole('button', { name: 'Hold to record' }).hover();
  const widths = await record(pill, 'width', async () => {
    await page.mouse.down();
    await page.waitForTimeout(700);
    const bar = card.locator('.will-change-transform > span').nth(14);
    const places = await record(bar, 'left', async () => {}, 900);
    // Between two sounds the wave keeps sliding: most frames move it, none by a whole bar.
    const steps = places.slice(1).map(([, left], index) => (places[index]?.[1] ?? left) - left);
    expect(steps.filter((step) => step !== 0).length).toBeGreaterThan(steps.length * 0.8);
    await page.mouse.up();
    await expect(card.getByRole('button', { name: 'Play recording' })).toBeVisible();
  });
  expect(biggestStep(widths)).toBeLessThan(25);
  // From the moment it is open it stays 300 wide, also when the player takes over.
  const [start] = widths[0] ?? [0];
  const open = widths.filter(([time]) => time > start + 650).map(([, width]) => width);
  // The last of its soft bounce is fine. Changing size again would be 20 or more.
  expect(Math.max(...open) - Math.min(...open)).toBeLessThan(4);

  const played = card.locator('[style*=clip-path]');
  await card.getByRole('button', { name: 'Play recording' }).click();
  // Chrome can need a second to open the sound device. Measure once there is sound.
  const audio = card.locator('audio');
  await expect
    .poll(() => audio.evaluate((it) => it instanceof HTMLAudioElement && it.currentTime))
    .toBeGreaterThan(0);
  const clips = await record(played, 'clipRight', async () => {}, 400);
  const moving = new Set(clips.map(([, right]) => right.toFixed(2)));
  expect(moving.size).toBeGreaterThan(clips.length * 0.5);
});

test('huddle makes space smoothly, also when you change your mind', async ({ page }) => {
  const card = await openCard(page, 'huddle');
  const mina = card.getByRole('listitem').first();
  const places = await record(mina, 'left', async () => {
    await card.getByRole('button', { name: 'Join huddle' }).click();
    await card.getByRole('button', { name: 'Leave' }).click();
    await page.waitForTimeout(90);
    await card.getByRole('button', { name: 'Join huddle' }).click();
    await expect(card.getByRole('button', { name: 'Leave' })).toBeVisible();
  });
  // Snapping into place would be 34. The rest leaves room for a busy computer.
  expect(biggestStep(places)).toBeLessThan(24);
  await expect(card.getByRole('listitem')).toHaveCount(3);
  await card.getByRole('button', { name: 'More options' }).click();
  await expect(card.getByRole('button', { name: 'Raise hand' })).toBeInViewport({ ratio: 0.99 });
  // The menu covers the faces behind it.
  await expect(card.getByRole('group', { name: 'More options' })).not.toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  );
  await page.waitForTimeout(400);
  const { violations } = await new AxeBuilder({ page }).include(LIVE).analyze();
  expect(violations).toEqual([]);
  await card.getByRole('button', { name: 'Raise hand' }).click();
  await expect(card.getByText('You raised your hand')).toBeVisible();
});

for (const [width, columns] of [
  [1280, 3],
  [820, 2],
  [375, 1],
] as const) {
  test(`cards pack closely in ${columns} column(s) at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('#showcase li[id]')).toHaveCount(counts.shown);
    const cards = await page.locator('#showcase li[id]').evaluateAll((items) =>
      items.map((item) => {
        const box = item.getBoundingClientRect();
        return {
          id: item.id,
          x: Math.round(box.x),
          right: Math.round(box.right),
          top: box.top,
          bottom: box.bottom,
        };
      }),
    );
    const lanes = [...new Set(cards.map(({ x }) => x))];
    expect(lanes).toHaveLength(columns);
    for (const lane of lanes) {
      // A wide card is in two lanes.
      const sorted = cards
        .filter(({ x, right }) => x <= lane && right > lane)
        .toSorted((a, b) => a.top - b.top);
      sorted.slice(1).forEach((card, index) => {
        const gap = card.top - (sorted[index]?.bottom ?? 0);
        expect(gap, `space above ${card.id}`).toBeGreaterThan(12);
        expect(gap, `space above ${card.id}`).toBeLessThan(26);
      });
    }
    const ends = lanes.map((lane) =>
      Math.max(...cards.filter(({ x, right }) => x <= lane && right > lane).map((c) => c.bottom)),
    );
    expect(Math.max(...ends) - Math.min(...ends), 'the columns end together').toBeLessThan(20);
    // Nothing in a demo is cut off by its card. Demos with a menu may open over the edge.
    const cut = await page.locator('#showcase li[id]').evaluateAll((items) =>
      items.flatMap((item) => {
        const stage = item.querySelector('button[aria-label$=" settings"]')?.parentElement
          ?.previousElementSibling;
        const clips = stage?.parentElement?.classList.contains('overflow-hidden');
        return stage && clips && stage.scrollHeight > stage.clientHeight + 1 ? [item.id] : [];
      }),
    );
    expect(cut).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
