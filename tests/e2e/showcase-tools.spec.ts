import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { LIVE, openCard } from './open-card';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

const problems = async (page: Page, selector: string) =>
  (await new AxeBuilder({ page }).include(selector).analyze()).violations;

test('create menu grows from its button, and the choice works', async ({ page }) => {
  const card = await openCard(page, 'create-menu');
  await card.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(card.getByRole('menuitem', { name: 'Page' })).toBeFocused();
  await page.waitForTimeout(500);
  await expect(card.getByRole('menuitem', { name: 'Folder' })).toBeInViewport({ ratio: 0.99 });
  expect(await problems(page, LIVE)).toEqual([]);
  await card.getByRole('menuitem', { name: 'Table' }).click();
  await expect(card.getByText('Table created')).toBeVisible();
  await expect(card.getByRole('menu')).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Create', exact: true })).toBeFocused();
});

test('assignees can be ticked, and clicking away closes the list', async ({ page }) => {
  const card = await openCard(page, 'assignee-picker');
  const trigger = card.getByRole('button', { name: /^Assignees/ });
  await trigger.click();
  // Everyone is chosen at first.
  await card.getByText('Aiko Mori').click();
  await expect(trigger).toHaveAccessibleName('Assignees: Mina Okafor, Theo Lind, Ravi Sen');
  await card.getByText('Aiko Mori').click();
  await expect(trigger).toHaveAccessibleName(
    'Assignees: Mina Okafor, Theo Lind, Ravi Sen, Aiko Mori',
  );
  await page.waitForTimeout(400);
  expect(await problems(page, LIVE)).toEqual([]);
  await page.getByRole('heading', { level: 1 }).click();
  await expect(card.getByRole('checkbox', { name: /Aiko/ })).toHaveCount(0);
});

test('image compare follows a drag', async ({ page }) => {
  const slider = (await openCard(page, 'image-compare')).getByRole('slider');
  const picture = page.getByAltText('The same artwork in color');
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw new Error('No picture');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, y, { steps: 10 });
  await page.mouse.up();
  await expect(slider).toHaveValue('20');
  await page.mouse.click(box.x + box.width * 0.9, y);
  await expect(slider).toHaveValue('90');
});

test('a thrown time ruler coasts on, then stops on a real time', async ({ page }) => {
  const card = await openCard(page, 'time-scrubber');
  const slider = card.getByRole('slider', { name: 'Meeting time' });
  const ruler = card.locator('[data-ruler]');
  await ruler.scrollIntoViewIfNeeded();
  const box = await ruler.boundingBox();
  if (!box) throw new Error('No ruler');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 250, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, y, { steps: 6 });
  await page.mouse.up();
  const value = Number(await slider.inputValue());
  // 150 pixels are 83 minutes. The throw adds the rest.
  expect(value).toBeGreaterThan(570 + 83);
  expect(value % 15).toBe(0);
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue(String(value + 15));
});

test('a signature is drawn, then Clear takes it back', async ({ page }) => {
  const card = await openCard(page, 'signature-pad');
  const pad = card.getByRole('img');
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  if (!box) throw new Error('No pad');
  await page.mouse.move(box.x + 40, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 40, { steps: 8 });
  await page.mouse.move(box.x + 200, box.y + 90, { steps: 8 });
  await page.mouse.up();
  await expect(pad).toHaveAccessibleName('Signature, signed');
  const ink = await pad.locator('path').boundingBox();
  // The ink is where the pen was, not somewhere else.
  expect(Math.abs((ink?.x ?? 0) - (box.x + 40))).toBeLessThan(4);
  await card.getByRole('button', { name: 'Clear' }).click();
  await expect(pad.locator('path')).toHaveCount(0);
});

test('search opens, finds a page, and explains a failure', async ({ page }) => {
  const card = await openCard(page, 'expanding-search');
  await card.getByRole('button', { name: 'Search pages' }).click();
  await page.keyboard.type('de');
  await expect(card.getByRole('option')).toHaveCount(3);
  // Colors are only final once the results have faded in.
  await page.waitForTimeout(400);
  expect(await problems(page, LIVE)).toEqual([]);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(card.getByText('Opened Brand guidelines')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Make it fail' }).check();
  await card.getByRole('button', { name: 'Search pages' }).click();
  await page.keyboard.type('de');
  await expect(card.getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('checklist adds a task and usage meter compacts', async ({ page }) => {
  const list = await openCard(page, 'checklist');
  await list.getByRole('textbox', { name: 'Add an item' }).fill('Thank the team');
  await page.keyboard.press('Enter');
  await list.getByText('Thank the team').click();
  await expect(list.getByText('2 of 4 done')).toBeVisible();

  const meter = await openCard(page, 'usage-meter');
  await expect(meter.getByText('35K left')).toBeVisible();
  await meter.getByRole('button', { name: 'Compact' }).click();
  await expect(meter.getByText('114.7K left')).toBeVisible();
  await meter.getByRole('button', { name: /^Chat/ }).hover();
  await expect(meter.getByText('18.7K')).toHaveCount(1);
});
