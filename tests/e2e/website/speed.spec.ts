import { expect, test, type Page } from '../test';

const isPicture = (url: string) => /\.(webp|avif|jpe?g|png|gif)$/.test(new URL(url).pathname);

function pictures(page: Page) {
  const seen: string[] = [];
  page.on('request', (request) => {
    if (isPicture(request.url())) seen.push(new URL(request.url()).pathname);
  });
  return seen;
}

test('the home page opens without the pictures further down, and loads them on the way', async ({
  page,
}) => {
  const seen = pictures(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(2000);
  // Chrome fetches lazy pictures when they are less than this far below the screen.
  const images = await page.evaluate((ahead) => {
    const limit = window.innerHeight + ahead;
    return [...document.images].map((image) => ({
      path: new URL(image.src).pathname,
      isNear: image.getBoundingClientRect().top < limit,
    }));
  }, 1250);
  const all = new Set(images.map(({ path }) => path));
  const near = new Set(images.filter(({ isNear }) => isNear).map(({ path }) => path));
  expect(seen.filter((path) => !near.has(path))).toEqual([]);
  expect(near.size).toBeLessThan(all.size / 2);
  await page.locator('#picture-drop').scrollIntoViewIfNeeded();
  const cover = page.locator('#picture-drop img').first();
  await expect
    .poll(() => cover.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
});

test('the home page downloads a demo, and the animation library, only when you come near', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  const scripts: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  const has = (name: string) => scripts.some((path) => path.includes(`/${name}`));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(scripts.filter((path) => path.includes('.demo-'))).toEqual([]);
  expect(has('slide-to-confirm')).toBe(false);
  // Before that, its place already shows the finished component.
  const slider = page.locator('#install').getByRole('slider', { name: 'Slide to pay $80' });
  await expect(slider).toBeAttached();
  await page.locator('#burn-away').scrollIntoViewIfNeeded();
  await expect.poll(() => has('burn-away.demo-')).toBe(true);
  await slider.scrollIntoViewIfNeeded();
  await expect.poll(() => has('slide-to-confirm')).toBe(true);
  await slider.focus();
  await expect(async () => {
    await page.keyboard.press('End');
    await expect(page.locator('#install').getByText('Paid', { exact: true }).first()).toBeVisible({
      timeout: 2500,
    });
  }).toPass({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test('every picture of ours is WebP', async ({ page }) => {
  const seen = pictures(page);
  await page.goto('/components/');
  await page.waitForTimeout(1500);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((path) => !path.endsWith('.webp'))).toEqual([]);
});

test('pages and scripts arrive packed with Brotli', async ({ page }) => {
  const plain: string[] = [];
  page.on('response', (response) => {
    const type = response.request().resourceType();
    if (!['document', 'script', 'stylesheet'].includes(type)) return;
    const { 'content-encoding': encoding, 'content-length': length } = response.headers();
    // The smallest files would only get longer.
    if (encoding !== 'br' && Number(length ?? 1000) > 300) plain.push(response.url());
  });
  const answer = await page.goto('/components/toast/');
  expect(answer?.headers()['content-encoding']).toBe('br');
  await page.waitForLoadState('load');
  expect(plain).toEqual([]);
});

test('typing in the search asks no server', async ({ page }) => {
  await page.goto('/components/');
  await page.waitForTimeout(1500);
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('combobox', { name: 'Search components' })).toBeFocused();
  await page.waitForTimeout(500);
  const asked: string[] = [];
  // The small pictures beside the results are files that never change.
  page.on('request', (request) => {
    if (request.resourceType() !== 'image') asked.push(request.url());
  });
  await page.keyboard.type('magnetic dock', { delay: 40 });
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
});
