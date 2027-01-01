import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '../test';
import { showTheme } from '../show-theme';
import { biggestStep, boxOf, record } from '../record';

/* On their own pages, where some demos are shown larger. A drag has to follow the pointer there too. */
async function openPage(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  await page.getByRole('button', { name: 'Decline' }).click();
}

test('toggle turns around halfway without a jump, and follows a drag', async ({ page }) => {
  await openPage(page, 'toggle');
  const toggle = page.getByRole('switch', { name: 'Notifications' });
  const thumb = page.locator('[data-thumb]').first();
  await expect(toggle).toBeChecked();
  const samples = await record(thumb, 'left', async () => {
    for (let press = 0; press < 6; press += 1) {
      await toggle.press('Space');
      await page.waitForTimeout(80);
    }
  });
  // The whole way is 31 pixels here.
  expect(biggestStep(samples)).toBeLessThan(14);
  await expect(toggle).toBeChecked();
  const box = await boxOf(toggle);
  await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 12, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(toggle).not.toBeChecked();
});

test('toggle flips back when saving fails', async ({ page }) => {
  await openPage(page, 'toggle');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const toggle = page.getByRole('switch', { name: 'Show when I am online' });
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.getByText('Could not save. Try again.')).toBeVisible();
  await expect(toggle).not.toBeChecked();
});

test('liquid tabs change their mind on the way, and the bead stays under the pointer', async ({
  page,
}) => {
  await openPage(page, 'liquid-tabs');
  const bead = page.locator('[data-bead]');
  const tab = (name: string) => page.getByRole('radio', { name });
  await tab('Home').focus();
  const samples = await record(bead, 'left', async () => {
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(90);
    }
  });
  // One tab is 84 pixels here. A jump would show as most of that.
  expect(biggestStep(samples)).toBeLessThan(45);
  await expect(tab('Chat')).toBeChecked();
  const start = await boxOf(bead);
  const middle = start.x + start.width / 2;
  await page.mouse.move(middle, start.y + 20);
  await page.mouse.down();
  await page.mouse.move(middle + 130, start.y + 20, { steps: 8 });
  await page.waitForTimeout(250);
  const held = await boxOf(bead);
  expect(Math.abs(held.x + held.width / 2 - middle - 130)).toBeLessThan(2);
  await page.mouse.up();
  await expect(tab('You')).toBeChecked();
});

test('delete button eats its label, offers undo and gets it back', async ({ page }) => {
  await openPage(page, 'delete-button');
  const button = page.getByRole('button', { name: 'Delete IMG_0231.jpg' });
  const undo = page.getByRole('button', { name: 'Undo deleting IMG_0231.jpg' });
  const face = page.locator('button', { has: page.locator('[data-lid]') });
  const before = (await boxOf(button)).width;
  const samples = await record(face, 'width', async () => {
    await button.click();
    await undo.click();
  });
  expect(biggestStep(samples)).toBeLessThan(30);
  expect((await boxOf(button)).width).toBeCloseTo(before, 0);
  const letters = await button
    .locator('.inline-block')
    .evaluateAll((all) =>
      all
        .map((letter) => getComputedStyle(letter))
        .map(({ opacity, transform }) => [opacity, transform]),
    );
  expect(letters).toEqual(letters.map(() => ['1', 'none']));
});

test('delete button gives the label back when the server says no', async ({ page }) => {
  await openPage(page, 'delete-button');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const button = page.getByRole('button', { name: 'Delete IMG_0231.jpg' });
  await button.click();
  await expect(page.getByText('Could not delete it. Try again.')).toBeVisible();
  await expect(button).toBeEnabled();
});

test('avatar faces fly into the list and back, even when interrupted', async ({ page }) => {
  await openPage(page, 'avatar-group');
  const group = page.getByRole('button', { name: /^Editors: / });
  for (let press = 0; press < 5; press += 1) {
    await group.press('Enter');
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(600);
  const list = page.getByRole('list', { name: 'Editors' });
  await expect(list.getByRole('listitem')).toHaveCount(6);
  const faces = await list
    .locator('img')
    .evaluateAll((all) =>
      all.map((face) => face.getBoundingClientRect()).map(({ x }) => Math.round(x)),
    );
  expect(new Set(faces).size).toBe(1);
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(group).toBeFocused();
  await expect(group.locator('img')).toHaveCount(4);
});

test('paper plane folds, waits for the server, flies, and can write again', async ({ page }) => {
  await openPage(page, 'paper-plane');
  const field = page.getByRole('textbox', { name: 'Write a note' });
  await field.fill('Hello');
  const samples = await record(
    page.locator('[data-plane]'),
    'left',
    async () => {
      await page.getByRole('button', { name: 'Fold and send' }).click();
    },
    1700,
  );
  expect(biggestStep(samples)).toBeLessThan(40);
  await expect(page.getByText('It is on its way', { exact: true })).toBeVisible();
  const again = page.getByRole('button', { name: 'Write another' });
  await expect(again).toBeFocused();
  await again.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
});

test('paper plane unfolds with the text still on it after a failure', async ({ page }) => {
  await openPage(page, 'paper-plane');
  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  const field = page.getByRole('textbox', { name: 'Write a note' });
  await field.fill('Hello');
  await page.getByRole('button', { name: 'Fold and send' }).click();
  await expect(page.getByText('It came back. Try again.')).toBeVisible();
  await expect(field).toHaveValue('Hello');
  await expect(field).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`playful components are readable in ${colorScheme} mode`, async ({ page }) => {
    await showTheme(page, colorScheme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openPage(page, 'toggle');
    for (const slug of ['toggle', 'liquid-tabs', 'delete-button', 'avatar-group', 'paper-plane']) {
      await page.goto(`/components/${slug}/`);
      await page.waitForTimeout(400);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(violations, slug).toEqual([]);
    }
  });
}
