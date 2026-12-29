import type { Page } from '@playwright/test';

/** Runs in the page. */
function save(mode: string) {
  localStorage.setItem('site-theme', JSON.stringify({ state: { mode }, version: 0 }));
  // What an open tab hears when the theme changes in another one.
  window.dispatchEvent(new StorageEvent('storage', { key: 'site-theme' }));
}

/** Opens the website as somebody who chose this theme. It also changes a page that is open. */
export async function showTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript(save, theme);
  if (page.url() !== 'about:blank') await page.evaluate(save, theme);
}
