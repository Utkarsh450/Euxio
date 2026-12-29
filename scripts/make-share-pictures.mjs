/* Makes the pictures that show when people share a link. Run it after `pnpm previews`.
   Usage: pnpm share-pictures [component…] */
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const only = process.argv.slice(2);
const data = async (file, type) =>
  `data:${type};base64,${(await readFile(new URL(`../${file}`, import.meta.url))).toString('base64')}`;
const preview = (slug) => data(`public/previews/${slug}-dark.webp`, 'image/webp');
const font = await data(
  'node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2',
  'font/woff2',
);
const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

const page = (inside) => `<style>
@font-face { font-family: Inter; src: url(${font}); font-weight: 100 900 }
* { box-sizing: border-box; margin: 0 }
body { width: 1200px; height: 630px; overflow: hidden; background: #0a0a0a; color: #f5f5f7; font-family: Inter; display: flex; align-items: center; gap: 56px; padding: 0 56px 0 72px }
.words { flex: 1; min-width: 0 }
.mark { width: 44px; display: block; margin-bottom: 36px }
h1 { font-size: 60px; line-height: 1.04; letter-spacing: -.032em; font-weight: 600; text-wrap: balance }
p { margin-top: 22px; font-size: 27px; line-height: 1.36; letter-spacing: -.012em; color: #a1a1a6; text-wrap: pretty }
img { display: block; border-radius: 28px; border: 1px solid #333336 }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; width: 620px }
.grid img { width: 100%; border-radius: 20px }
</style><body><div class="words"><svg class="mark" viewBox="0 0 32 32"><rect width="32" height="32" rx="10" fill="#f5f5f7"/><path d="M9.5 16.5l4.5 4.5 8.5-9.5" fill="none" stroke="#0a0a0a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${inside}`;

const files = await Promise.all(
  (await readdir('public/r')).map(async (name) =>
    JSON.parse(await readFile(`public/r/${name}`, 'utf8')),
  ),
);
const shots = [
  {
    name: 'home',
    html: async () => {
      const slugs = ['agent-approval', 'agent-plan', 'agent-diff', 'agent-fleet'];
      const images = await Promise.all(slugs.map(preview));
      return page(
        `<h1>React components that feel alive.</h1><p>For apps where AI agents work and people stay in control.</p></div><div class="grid">${images.map((src) => `<img src="${src}">`).join('')}</div>`,
      );
    },
  },
  ...files.map(({ name, title, description }) => ({
    name,
    html: async () =>
      page(
        `<h1>${safe(title)}</h1><p>${safe(description)}.</p></div><img width="580" src="${await preview(name)}">`,
      ),
  })),
].filter(({ name }) => only.length === 0 || only.includes(name));

await mkdir('public/share', { recursive: true });
const count = shots.length;
const browser = await chromium.launch({ channel: 'chrome' });
async function work() {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (let shot = shots.shift(); shot; shot = shots.shift()) {
    await tab.setContent(await shot.html());
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: `public/share/${shot.name}.jpg`, type: 'jpeg', quality: 84 });
  }
}
await Promise.all([work(), work(), work()]);
await browser.close();
process.stdout.write(`Made ${count} pictures\n`);
