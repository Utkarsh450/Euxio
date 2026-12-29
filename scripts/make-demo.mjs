/* Films three components for the README. Needs the site on port 5180 (`pnpm dev`) and ffmpeg. Usage: pnpm demo */
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';

const size = { width: 760, height: 560 };
const folder = await mkdtemp(path.join(tmpdir(), 'demo-'));
const browser = await chromium.launch({ channel: 'chrome' });

/** Films one component by itself, without the page around it. */
async function film(slug, act) {
  const context = await browser.newContext({
    viewport: size,
    colorScheme: 'dark',
  });
  const page = await context.newPage();
  await page.goto(`http://localhost:5180/components/${slug}`, { waitUntil: 'networkidle' });
  const stage = page.locator('[data-backdrop]').first();
  await stage.waitFor();
  await page.evaluate(() => {
    const shown = document.querySelector('[data-backdrop]');
    shown.style.cssText += ';position:fixed;inset:0;z-index:2147483647;border-radius:0;height:auto';
    shown.lastElementChild.remove();
    for (let up = shown.parentElement; up; up = up.parentElement) {
      up.style.transform = 'none';
      up.style.overflow = 'visible';
    }
  });
  await page.addStyleTag({
    content: 'body { visibility: hidden } [data-backdrop] { visibility: visible }',
  });
  await page.waitForTimeout(700);
  // Chrome itself sends each new picture, so nothing has to be downloaded for a video.
  const frames = [];
  const chrome = await context.newCDPSession(page);
  chrome.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ data, time: metadata.timestamp });
    void chrome.send('Page.screencastFrameAck', { sessionId });
  });
  await chrome.send('Page.startScreencast', { format: 'png' });
  await act(stage, page);
  await chrome.send('Page.stopScreencast');
  const end = Date.now() / 1000;
  await context.close();
  const list = await Promise.all(
    frames.map(async ({ data, time }, at) => {
      const file = path.join(folder, `${slug}-${String(at).padStart(4, '0')}.png`);
      await writeFile(file, Buffer.from(data, 'base64'));
      return `file '${file}'\nduration ${Math.max(0.01, (frames[at + 1]?.time ?? end) - time)}`;
    }),
  );
  return list.join('\n');
}
const wait = (page, time) => page.waitForTimeout(time);

try {
  const clips = [
    await film('agent-approval', async (stage, page) => {
      await wait(page, 1200);
      await stage.getByRole('button', { name: 'Approve' }).click();
      await wait(page, 2600);
    }),
    await film('agent-plan', async (stage, page) => {
      await wait(page, 900);
      await stage.getByRole('button', { name: 'Approve' }).click();
      await wait(page, 3600);
    }),
    await film('agent-fleet', async (_stage, page) => wait(page, 3600)),
  ];
  const list = path.join(folder, 'list.txt');
  await writeFile(list, clips.join('\n'));
  const filter =
    'fps=12,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none:diff_mode=rectangle';
  execFileSync(
    'ffmpeg',
    `-y -loglevel error -f concat -safe 0 -i ${list} -filter_complex ${filter} docs/demo.gif`.split(
      ' ',
    ),
  );
} finally {
  await browser.close();
  await rm(folder, { recursive: true, force: true });
}
