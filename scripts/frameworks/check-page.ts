import path from 'node:path';
import { readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { expect, type Browser } from '@playwright/test';
import { serve } from './serve.ts';

/** Shows the whole example at once in a project without React, and expects no error at all. */
export async function checkAll(browser: Browser, folder: string, least: number) {
  const site = await serve(folder);
  const page = await browser.newPage();
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  try {
    await page.goto(`${site.address}#all`);
    const parts = page.locator('main > *');
    await expect.poll(() => parts.count(), { timeout: 20_000 }).toBeGreaterThanOrEqual(least);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    assert.deepEqual(problems, []);
  } finally {
    await page.close();
    site.close();
  }
}

/** Loads the file of every component in a plain page. Each must bring at least one component and `mount`. */
export async function checkImports(browser: Browser, folder: string): Promise<number> {
  const entries = await readdir(path.join(folder, 'components'), { withFileTypes: true });
  const slugs = entries
    .filter((entry) => entry.isDirectory() && entry.name !== 'interaction-core')
    .map(({ name }) => name);
  const site = await serve(folder);
  const page = await browser.newPage();
  try {
    await page.goto(site.address);
    const broken = await page.evaluate(async (names) => {
      const results = await Promise.all(
        names.map(async (name) => {
          try {
            const address = new URL(`components/${name}/${name}.js`, document.baseURI).href;
            const found: Record<string, unknown> = await import(address);
            const hasComponent = Object.keys(found).some((key) => /^[A-Z]/.test(key));
            return hasComponent && typeof found['mount'] === 'function' ? '' : `${name}: empty`;
          } catch (error) {
            return `${name}: ${String(error)}`;
          }
        }),
      );
      return results.filter(Boolean);
    }, slugs);
    assert.deepEqual(broken, []);
    return slugs.length;
  } finally {
    await page.close();
    site.close();
  }
}

/** Uses the same small page in every framework: own content, events, a text field, taking away. */
export async function checkPage(browser: Browser, folder: string) {
  const site = await serve(folder);
  const page = await browser.newPage();
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.location().url.endsWith('favicon.ico')) {
      problems.push(message.text());
    }
  });
  try {
    await page.goto(site.address);
    const pond = page.locator('canvas').locator('..');
    await expect(pond).toHaveCSS('height', '240px');
    // The content is still in the hands of the framework.
    await pond.getByRole('button', { name: 'Clicked 0' }).click();
    await expect(pond.getByRole('button', { name: 'Clicked 1' })).toBeVisible();

    const field = page.getByRole('textbox', { name: 'Name' });
    await expect(field)
      .toHaveText('Ada')
      .catch(() => expect(field).toHaveValue('Ada'));
    await field.press('Home');
    await field.press('ArrowRight');
    await field.pressSequentially('nn');
    await expect(page.locator('output', { hasText: 'Annda' })).toBeVisible();

    await page.getByRole('button', { name: 'Hide' }).click();
    await expect(page.locator('canvas')).toHaveCount(0);
    assert.deepEqual(problems, []);
  } finally {
    await page.close();
    site.close();
  }
}
