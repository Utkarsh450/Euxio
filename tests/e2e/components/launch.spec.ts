import { expect, test } from '../test';
import { person } from '../person';

const site = 'https://library.test';

test('search engines find every public page, and no private one', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(`${site}/sitemap.xml`);
  const map = await (await request.get('/sitemap.xml')).text();
  const pages = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address ?? '');
  expect(pages.length).toBeGreaterThan(130);
  expect(pages).toContain(`${site}/components/agent-approval/`);
  expect(pages.filter((page) => /saved|devices|review|errors/.test(page))).toEqual([]);
  const answers = await Promise.all(
    pages.map(async (page) => {
      const html = await (await request.get(page.replace(site, ''))).text();
      return html.includes(`rel="canonical" href="${page}"`);
    }),
  );
  expect(answers.every(Boolean)).toBe(true);
});

test('a shared link has a picture, a title and a text', async ({ page, request }) => {
  await page.goto('/components/agent-approval/');
  await expect(page).toHaveTitle(/^Agent approval React component/);
  const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
  const answer = await request.get(picture?.replace(site, '') ?? '');
  expect(answer.headers()['content-type']).toBe('image/jpeg');
  // The page and its title stay right when people go on without a reload.
  await page.goto('/pricing/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}/pricing/`);
});

test('AI tools can read the list and each component', async ({ request }) => {
  const list = await (await request.get('/llms.txt')).text();
  const link = /\[Agent plan\]\(([^)]+)\)/.exec(list)?.[1] ?? '';
  const guide = await (await request.get(link.replace(site, ''))).text();
  expect(guide).toContain('# Agent plan');
  expect(guide).toContain('npx euxio-ui add agent-plan');
});

test('a problem on the website reaches the admin, who marks it as fixed', async ({
  browser,
  page,
}) => {
  const words = `Broken on purpose ${Date.now().toString(36)}`;
  await page.goto('/pricing/');
  await page.waitForLoadState('networkidle');
  const sent = page.waitForResponse((answer) => answer.url().endsWith('/errors'));
  await page.evaluate((text) => {
    setTimeout(() => {
      throw new Error(text);
    });
  }, words);
  expect((await sent).status()).toBe(204);

  const admin = await person(browser, 'admin', '/errors/');
  const row = admin.getByRole('listitem').filter({ hasText: words });
  await expect(row).toContainText('Website · /pricing/ · Chrome');
  await row.getByRole('button', { name: `Fixed: Error: ${words}` }).click();
  await expect(row).toHaveCount(0);
  await expect(admin.getByRole('heading', { name: 'Errors' })).toBeFocused();
});

test('the page stays when a decoration cannot be downloaded', async ({ page }) => {
  let blocked = 0;
  await page.route(/\/assets\/(pixel-snow|pixel-leaf-fall|dot-grid)/, (route) => {
    blocked += 1;
    return route.abort();
  });
  await page.goto('/');
  await expect.poll(() => blocked).toBeGreaterThan(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Something went wrong')).toHaveCount(0);
});

test('a component is asked for together with its page', async ({ page }) => {
  // The preview server only finds the finished page by its full name. The host finds it by both.
  const html = await (await page.request.get('/components/jellyfish/index.html')).text();
  expect(html).toMatch(/rel="modulepreload" href="\/assets\/jellyfish\.demo-/);
});

for (const address of ['/', '/components/pin-notes/']) {
  test(`a finished demo never turns into a placeholder at ${address}`, async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((changes) => {
        for (const node of changes.flatMap(({ addedNodes }) => [...addedNodes])) {
          if (!(node instanceof Element)) continue;
          if (node.matches('[data-loading]') || node.querySelector('[data-loading]')) {
            document.documentElement.dataset['flashed'] = '';
          }
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto(address, { waitUntil: 'networkidle' });
    await expect(page.locator('main').first()).toBeVisible();
    await expect(page.locator('html[data-flashed]')).toHaveCount(0);
  });
}
