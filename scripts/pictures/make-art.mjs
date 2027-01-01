// Draws the demo artwork in public/art. Run: node scripts/pictures/make-art.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

function draw(name) {
  const W = 624;
  const H = 800;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d');
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const sky = (...stops) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  };
  const art = {
    peak() {
      sky('#5f8fcb', '#8fb2dd');
      // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs inside the page
      const ridge = (x) =>
        190 + Math.abs(x - 265) * (x < 265 ? 0.78 : 0.86) + 14 * Math.sin(x / 31);
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) c.lineTo(x, ridge(x));
      c.lineTo(W, H);
      const g = c.createLinearGradient(0, 180, 0, H);
      g.addColorStop(0, '#f7a8c6');
      g.addColorStop(0.45, '#f0508f');
      g.addColorStop(1, '#ff8dbd');
      c.fillStyle = g;
      c.fill();
      for (let row = 0; row < 62; row += 1) {
        const t = row / 61;
        for (let col = -4; col < 56; col += 1) {
          const x = col * 12 + 10 * Math.sin(t * 6 + col * 0.12);
          const top = ridge(x);
          const y = top + 6 + t * (H - top) + 26 * Math.sin(x / 85 + 1) * t * (1 - t) * 3;
          const glow = Math.exp(-(((y - (430 + x * 0.24)) / 34) ** 2));
          c.fillStyle = `rgba(255,${240 + rand() * 15},${245 + rand() * 10},${0.5 + glow * 0.5})`;
          c.beginPath();
          c.ellipse(x, y, 2.6 + glow * 2.4, 3.6 + glow * 3 + t * 1.6, 0.2, 0, 7);
          c.fill();
        }
      }
      for (let i = 0; i < 5200; i += 1) {
        const x = rand() * W;
        const depth = rand() ** 2 * (x < 250 ? 150 : 46);
        c.fillStyle = ['#6d7b22', '#8c9a3a', '#4c5a1a', '#c7cf8a'][Math.floor(rand() * 4)];
        c.globalAlpha = 0.75;
        c.fillRect(x, ridge(x) - 4 + depth, 2 + rand() * 4, 2 + rand() * 3);
      }
    },
    bloom() {
      sky('#123f74', '#1d5a96');
      const colors = ['#ff8a80', '#ffe27a', '#6fbf4a', '#f6f1ff', '#ff9ecb', '#bfe3ff'];
      for (let ring = 5; ring >= 0; ring -= 1) {
        for (let i = 0; i < 5200; i += 1) {
          const a = rand() * Math.PI * 2;
          const petal = 1 + 0.26 * Math.cos(a * 5 + ring * 0.25);
          const r = (50 + ring * 38 + rand() * 40) * petal;
          const x = W / 2 + Math.cos(a) * r;
          const y = H * 0.47 + Math.sin(a) * r;
          const length = 16 + rand() * 26;
          const bend = a + (rand() - 0.5) * 0.9;
          c.strokeStyle = colors[(ring + (rand() > 0.86 ? 1 : 0)) % colors.length];
          c.globalAlpha = 0.3 + rand() * 0.45;
          c.lineWidth = 1 + rand() * 1.4;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(bend) * length, y + Math.sin(bend) * length);
          c.stroke();
        }
      }
      for (let i = 0; i < 2600; i += 1) {
        const a = rand() * 7;
        const r = rand() ** 0.6 * 54;
        c.globalAlpha = 0.8;
        c.fillStyle = ['#0d3b1d', '#1f6b2f', '#f3c64a'][Math.floor(rand() * 3)];
        c.fillRect(W / 2 + Math.cos(a) * r, H * 0.47 + Math.sin(a) * r, 3, 3);
      }
    },
    dunes() {
      sky('#2f66c8', '#7fb0f2', '#cfe4ff');
      const bands = ['#ff9ac6', '#2f8f4d', '#3fb1ee', '#f7d7ec', '#1c62c9', '#8fd14f'];
      bands.forEach((color, band) => {
        for (let line = 0; line < 60; line += 1) {
          const base = 330 + band * 82 + line * 2.4;
          c.strokeStyle = color;
          c.globalAlpha = 0.95 - line * 0.006;
          c.lineWidth = 3.2;
          c.beginPath();
          for (let x = -10; x <= W + 10; x += 8) {
            const y =
              base + 58 * Math.sin(x / 130 + band * 1.7) + 18 * Math.sin(x / 47 + line * 0.05);
            if (x < 0) c.moveTo(x, y);
            else c.lineTo(x, y);
          }
          c.stroke();
        }
      });
    },
    ink() {
      sky('#f3f2ee', '#e6e4de');
      for (let hair = 0; hair < 190; hair += 1) {
        const r = 158 + (hair / 190) * 74 + rand() * 4;
        const start = -1.1 + rand() * 0.25;
        const end = start + 5 + rand() * 0.75;
        c.strokeStyle = '#161616';
        c.globalAlpha = 0.18 + rand() * 0.6;
        c.lineWidth = 0.6 + rand() * 1.9;
        c.beginPath();
        c.ellipse(W / 2, H * 0.48, r, r * 1.04, 0.3, start, end);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#d5392c';
      c.fillRect(W - 128, H - 150, 46, 46);
    },
  };
  art[name]();
  c.globalAlpha = 1;
  const pixels = c.getImageData(0, 0, W, H);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (rand() - 0.5) * 26;
    for (let k = 0; k < 3; k += 1) pixels.data[i + k] += grain;
  }
  c.putImageData(pixels, 0, 0);
  return canvas.toDataURL('image/webp', 0.72).split(',')[1];
}

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await Promise.all(
  ['peak', 'bloom', 'dunes', 'ink'].map(async (name) => {
    const data = await page.evaluate(draw, name);
    writeFileSync(
      new URL(`../../public/art/${name}.webp`, import.meta.url),
      Buffer.from(data, 'base64'),
    );
  }),
);
await browser.close();
