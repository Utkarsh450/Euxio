import { expect, type Page } from '@playwright/test';

/** The live component on its own page, for accessibility checks. */
export const LIVE = 'section[aria-label$=", live"]';

/** Opens the page of one component. Its settings are always open there, below the component. */
export async function openCard(page: Page, slug: string) {
  await page.goto(`/components/${slug}/`);
  const card = page.locator(LIVE);
  await expect(card.locator('[data-loading]')).toHaveCount(0);
  await card.scrollIntoViewIfNeeded();
  return card;
}
