import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { createPaperPainter, type Fiber } from './split-bill.painter';
import { PAPER, partsOf, printBill } from './split-bill.print';
import type { Share } from './split-bill.shares';
import {
  COLUMNS,
  createNet,
  nextStitch,
  stepPaper,
  type Hand,
  type Net,
  type Paper,
} from './split-bill.sheet';

export interface BillSettings {
  place: string;
  note: string | undefined;
  shares: readonly Share[];
  format: (amount: number) => string;
  isPrinted: boolean;
  onPrinted: () => void;
  onTear: (id: string) => void;
}

const STEP = 1 / 120;
/** A line of text, and the seconds it takes: first it moves, then it waits for the next one. */
const LINE = 16;
const LINE_TIME = 0.062;
/** Pulled less than this, the stitches hold. */
const HOLDS = 26;
const FADES = [0.55, 0.95] as const;
const nothing = { change: () => undefined, tear: () => false, destroy: () => undefined };

/** Lets go of a part: it tips over, and sails down. */
function letFall(net: Net, isFromLeft: boolean) {
  for (let i = 0; i < net.now.length; i += 3) {
    const column = (i / 3) % COLUMNS;
    const side = (column / (COLUMNS - 1) - 0.5) * (isFromLeft ? 1 : -1);
    net.before[i] = (net.before[i] ?? 0) - (isFromLeft ? 0.35 : -0.35);
    net.before[i + 1] = (net.before[i + 1] ?? 0) + side * 1.6;
    net.before[i + 2] = (net.before[i + 2] ?? 0) - 0.9 - side;
  }
}

/** The paper below the machine: it prints, hangs, and lets itself be torn. */
export function createBill(host: HTMLElement, first: BillSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute -inset-x-24 inset-y-0 h-full w-[calc(100%+12rem)]';
  const gl = canvas.getContext('webgl2', { antialias: true });
  const painter = gl && createPaperPainter(gl);
  if (!gl || !painter) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;

  let paper: Paper = { nets: [], width: PAPER, out: 0, long: 1, time: 0 };
  let hand: (Hand & { isFromLeft: boolean }) | null = null;
  /** Parts that a button tears, and how far along that is. */
  const pulls = new Map<Net, number>();
  /** Those the owner knows are gone. */
  const told = new Set<string>();
  let fibers: Fiber[] = [];
  let owed = 0;
  let fed = 0;
  let lastLine = 0;
  let isDark = false;
  const view = { width: 1, height: 1, pixel: 1 };

  function load() {
    const { parts, long } = partsOf(settings.shares);
    paper = {
      nets: parts.map((part) => createNet(part.id, part.from, part.long, PAPER)),
      width: PAPER,
      out: 0,
      long,
      time: 0,
    };
    hand = null;
    pulls.clear();
    told.clear();
    fibers = [];
    fed = 0;
    lastLine = 0;
    print();
  }
  function print() {
    const font =
      getComputedStyle(canvas).getPropertyValue('--font-mono') || 'ui-monospace, Menlo, monospace';
    const printed = printBill({ ...settings, font });
    if (printed) painter?.print(printed);
  }
  /** Everything is out, and hangs still. */
  function hangAtOnce() {
    paper.out = paper.long;
    for (const net of paper.nets) {
      const made = createNet(net.id, net.from, net.long, PAPER);
      net.now.set(made.now);
      net.before.set(made.now);
    }
    for (let i = 0; i < 90; i += 1) stepPaper(paper, null);
  }

  function shed(net: Net, column: number, much: number) {
    const at = column * 3;
    for (let i = 0; i < much; i += 1)
      fibers.push({
        x: (net.now[at] ?? 0) + (Math.random() - 0.5) * 14,
        y: (net.now[at + 1] ?? 0) + (Math.random() - 0.5) * 4,
        z: (net.now[at + 2] ?? 0) + 4,
        vx: (Math.random() - 0.5) * 150,
        vy: -30 - Math.random() * 130,
        spin: Math.random() * 6,
        size: 1,
        age: 0,
        lasts: 0.7 + Math.random() * 1.1,
      });
  }

  /** Cuts the next stitch above a part. When the last is cut, it comes off, and the rest closes up. */
  function rip(net: Net, isFromLeft: boolean) {
    const index = paper.nets.indexOf(net);
    const column = nextStitch(net.stitches, isFromLeft);
    if (column >= 0) {
      net.stitches[column] = 0;
      shed(net, column, 5);
      if (column % 2 === 0) playSound('tick', (isFromLeft ? column : COLUMNS - column) / 2);
      // The seam below opens a moment later.
      const below = paper.nets[index + 1];
      const cut = net.stitches.reduce((sum, one) => sum + 1 - one, 0);
      if (below && !below.isFree && cut > 5) {
        const other = nextStitch(below.stitches, isFromLeft);
        if (other >= 0) below.stitches[other] = 0;
      }
      if (nextStitch(net.stitches, isFromLeft) >= 0) return;
    }
    net.isFree = true;
    pulls.delete(net);
    playSound('pop');
    for (let i = 0; i < COLUMNS; i += 2) shed(net, i, 2);
    const below = paper.nets[index + 1];
    // Free parts go to the end, so the others are neighbors again.
    paper.nets.splice(index, 1);
    paper.nets.push(net);
    if (below && !below.isFree) below.stitches.fill(0.015);
    if (hand?.net !== net) letFall(net, isFromLeft);
  }
  function pull() {
    if (hand && !hand.net.isFree) {
      const at = hand.point * 3;
      const { now } = hand.net;
      const x = hand.x - (now[at] ?? 0);
      const y = hand.y - (now[at + 1] ?? 0);
      const far = Math.hypot(x, y);
      if (far > HOLDS && hand.net.id) {
        owed += Math.min(1.6, (far - HOLDS) / 42) * 0.62;
        while (owed >= 1 && !hand.net.isFree) {
          owed -= 1;
          rip(hand.net, hand.isFromLeft);
        }
      }
    }
    for (const [net, part] of pulls) {
      pulls.set(net, part + STEP * 58);
      if (part >= 1) {
        pulls.set(net, part - 1);
        rip(net, false);
      }
      // As if fingers took its corner.
      const corner = (net.rows * COLUMNS - 2) * 3;
      net.now[corner] = (net.now[corner] ?? 0) + 0.22;
      net.now[corner + 1] = (net.now[corner + 1] ?? 0) + 0.3;
      net.now[corner + 2] = (net.now[corner + 2] ?? 0) + 0.34;
    }
  }

  function feed(seconds: number) {
    if (!settings.isPrinted || paper.out >= paper.long) return;
    fed += seconds;
    const now = fed / LINE_TIME;
    const line = Math.floor(now);
    const inside = Math.min(1, (now - line) / 0.55);
    paper.out = Math.min(paper.long, (line + inside * inside * (3 - 2 * inside)) * LINE);
    if (line !== lastLine) {
      lastLine = line;
      if (line % 2 === 0) playSound('tick', line % 3);
    }
    if (paper.out >= paper.long) settings.onPrinted();
  }

  const seen = (net: Net) => {
    if (!net.isFree) return 1;
    if (hand?.net === net) return 1;
    return Math.max(0, Math.min(1, 1 - (net.age - FADES[0]) / (FADES[1] - FADES[0])));
  };
  function draw() {
    painter?.paint(paper, fibers, { ...view, isDark }, seen);
  }
  let left = 0;
  function paint(seconds: number): boolean {
    if (gl?.isContextLost()) return false;
    if (!settings.isPrinted && paper.out === 0 && fibers.length === 0) {
      draw();
      return false;
    }
    if (still) {
      draw();
      return false;
    }
    feed(seconds);
    left = Math.min(0.034, left + seconds);
    while (left >= STEP) {
      left -= STEP;
      pull();
      stepPaper(paper, hand);
    }
    for (const bit of fibers) {
      bit.age += seconds;
      bit.vy += 190 * seconds;
      const drag = Math.exp(-seconds * 2.6);
      bit.vx *= drag;
      bit.vy *= drag;
      bit.x += (bit.vx + Math.sin(bit.age * 6 + bit.spin) * 16) * seconds;
      bit.y += bit.vy * seconds;
      bit.spin += seconds * 4;
    }
    fibers = fibers.filter(({ age, lasts }) => age < lasts);
    paper.nets = paper.nets.filter((net) => seen(net) > 0);
    draw();
    // Paper in the air of a room never hangs quite still.
    return true;
  }
  const loop = createPaintLoop(host, paint, 0.034);

  const sizes = new ResizeObserver(() => {
    const pixel = Math.min(2, window.devicePixelRatio);
    view.width = Math.max(1, canvas.clientWidth);
    view.height = Math.max(1, canvas.clientHeight);
    view.pixel = pixel;
    canvas.width = Math.round(view.width * pixel);
    canvas.height = Math.round(view.height * pixel);
    draw();
    loop.wake();
  });
  sizes.observe(host);

  const placeOf = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host);
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (event.clientY - box.top) / scale,
    };
  };
  const release = () => {
    if (!hand) return;
    const { net, isFromLeft } = hand;
    hand = null;
    owed = 0;
    if (net.isFree) {
      net.age = 0;
      letFall(net, isFromLeft);
      told.add(net.id);
      settings.onTear(net.id);
      return;
    }
    // Torn far enough, it finishes by itself. Otherwise the last stitches hold.
    const cut = net.stitches.reduce((sum, one) => sum + 1 - one, 0);
    if (cut > COLUMNS * 0.55) tear(net.id);
  };
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || paper.out < paper.long || still) return;
      const { x, y } = placeOf(event);
      let best = { far: 30, net: paper.nets[0], point: 0 };
      for (const net of paper.nets) {
        if (net.isFree) continue;
        for (let point = 0; point < net.rows * COLUMNS; point += 1) {
          const far = Math.hypot((net.now[point * 3] ?? 0) - x, (net.now[point * 3 + 1] ?? 0) - y);
          if (far < best.far) best = { far, net, point };
        }
      }
      if (best.far >= 30 || !best.net) return;
      capturePointer(host, event.pointerId);
      hand = { net: best.net, point: best.point, x, y, isFromLeft: x < 0 };
      host.dataset.held = '';
      loop.wake();
    },
    { signal },
  );
  host.addEventListener('pointermove', (event) => hand && Object.assign(hand, placeOf(event)), {
    signal,
  });
  for (const name of ['pointerup', 'pointercancel'] as const)
    host.addEventListener(
      name,
      () => {
        delete host.dataset.held;
        release();
      },
      { signal },
    );

  /** Tears a part off by itself. Returns whether there is such a part. */
  function tear(id: string): boolean {
    const net = paper.nets.find((one) => one.id === id && !one.isFree);
    if (!net) return false;
    if (!told.has(id)) {
      told.add(id);
      settings.onTear(id);
    }
    if (still) {
      const index = paper.nets.indexOf(net);
      paper.nets.splice(index, 1);
      hangAtOnce();
      draw();
    } else pulls.set(net, 0);
    loop.wake();
    return true;
  }

  const look = new MutationObserver(() => {
    isDark = isDarkNow();
    loop.wake();
  });
  const isDarkNow = () => {
    const [red, green, blue] = rgbOf(getComputedStyle(canvas).color);
    return red + green + blue > 1.5;
  };
  isDark = isDarkNow();
  look.observe(document.documentElement, { attributes: true });
  load();
  void document.fonts?.ready.then(() => {
    if (signal.aborted) return;
    print();
    draw();
  });
  if (settings.isPrinted) hangAtOnce();

  return {
    change(next: BillSettings) {
      const old = settings;
      settings = next;
      if (next.shares !== old.shares || next.place !== old.place || next.note !== old.note) {
        load();
        if (next.isPrinted) hangAtOnce();
      } else if (next.isPrinted !== old.isPrinted) {
        if (!next.isPrinted) load();
        else if (still) {
          hangAtOnce();
          next.onPrinted();
        }
      }
      draw();
      loop.wake();
    },
    tear,
    destroy() {
      events.abort();
      sizes.disconnect();
      look.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
