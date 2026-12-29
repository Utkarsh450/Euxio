import { expect, test } from '@playwright/test';

test('the installation steps follow the framework and package manager, and remember them', async ({
  page,
}) => {
  await page.goto('/installation/');
  const steps = page.getByRole('article');
  await page.getByRole('radio', { name: 'Vue' }).check({ force: true });
  await page.getByRole('radio', { name: 'pnpm' }).first().check({ force: true });
  await expect(steps).toContainText('pnpm create vite@latest my-app --template vue-ts');
  await expect(steps).toContainText('pnpm dlx euxio add');
  await expect(page.getByRole('region', { name: 'Example' })).toContainText('/vue');

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Vue' })).toBeChecked();
  await expect(steps).toContainText('pnpm add tailwindcss');
});

test('a component page writes its usage for the chosen framework', async ({ page }) => {
  await page.goto('/components/dock/');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  const usage = page.getByRole('region', { name: 'Usage' });
  await usage.getByRole('radio', { name: 'Laravel' }).check({ force: true });
  await expect(usage).toContainText('resources/js/app.js');
  await usage.getByRole('radio', { name: 'Svelte' }).check({ force: true });
  await expect(usage).toContainText('use:dock');
});
