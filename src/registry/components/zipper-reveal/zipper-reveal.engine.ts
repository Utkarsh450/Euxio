/* oxlint-disable unicorn/no-array-fill-with-reference-type -- it takes the fill of a canvas for the fill of an array */
import { rgbOf } from '@/registry/core/canvas';
import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { ease, gapAt, settle } from './zipper-reveal.motion';

export interface ZipperSettings {
  color: string;
  metal: string;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

/** Room for the slider at both ends. */
const TOP = 26;
const BOTTOM = 62;
const TOOTH = 9;
const STEP = 6;

function tone(color: string, light: number): string {
  const parts = rgbOf(color).map((part) =>
    light < 1 ? part * light : part + (1 - part) * (light - 1),
  );
  return `rgb(${parts.map((part) => Math.round(part * 255)).join(' ')})`;
}

export function createZipper({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<ZipperSettings>) {
  const slider = host.querySelector<HTMLElement>('[role=slider]');
  const behind = host.querySelector<HTMLElement>('[data-behind]');
  if (!slider || !behind) return null;
  let settings = first;
  let pull = 0;
  let goal = 0;
  /** From 0 to 1, how far the two halves have left the picture. */
  let open = 0;
  let told = false;
  let drag: { id: number; from: number; start: number; moved: boolean } | null = null;
  let heard = 0;

  function paintSide(pen: CanvasRenderingContext2D, side: 1 | -1, width: number, height: number) {
    const middle = width / 2;
    const edge = (y: number) => {
      const part = (y - TOP) / (height - TOP - BOTTOM);
      return middle + side * gapAt(pull, open, part) * middle;
    };
    const outside = side > 0 ? width + 30 : -30;
    const cloth = new Path2D();
    cloth.moveTo(outside, -20);
    for (let y = -20; y <= height + 20; y += STEP) cloth.lineTo(edge(y), y);
    cloth.lineTo(edge(height + 20), height + 20);
    cloth.lineTo(outside, height + 20);
    cloth.closePath();

    pen.save();
    pen.shadowColor = 'rgb(0 0 0 / 0.45)';
    pen.shadowBlur = pull > 0 ? 22 : 0;
    pen.fillStyle = settings.color;
    pen.fill(cloth);
    pen.restore();
    pen.save();
    pen.clip(cloth);
    // The cloth bends up toward its edge, so light runs along it.
    const seams: [off: number, wide: number, color: string][] = [
      [34, 44, 'rgb(255 255 255 / 0.05)'],
      [14, 26, tone(settings.color, 0.82)],
      [28, 1.5, tone(settings.color, 0.6)],
      [30, 1, 'rgb(255 255 255 / 0.18)'],
    ];
    for (const [off, wide, color] of seams) {
      pen.strokeStyle = color;
      pen.lineWidth = wide;
      pen.beginPath();
      for (let y = -20; y <= height + 20; y += STEP) pen.lineTo(edge(y) + side * off, y);
      pen.stroke();
    }
    pen.strokeStyle = tone(settings.color, 1.45);
    pen.lineWidth = 1.6;
    pen.setLineDash([8, 6]);
    pen.beginPath();
    for (let y = -20; y <= height + 20; y += STEP) pen.lineTo(edge(y) + side * 40, y);
    pen.stroke();
    pen.setLineDash([]);
    pen.restore();

    // Teeth of the two sides take turns, so they lock when closed.
    const dark = new Path2D();
    const bright = new Path2D();
    for (let at = 0; at * TOOTH < height + 20; at += 1) {
      const y = at * TOOTH + (side > 0 ? 0 : TOOTH / 2);
      const x = edge(y);
      const lean = Math.atan2(edge(y + 4) - edge(y - 4), 8);
      const turn = new DOMMatrix().translate(x, y).rotate((-lean * 180) / Math.PI);
      const tooth = new Path2D();
      tooth.roundRect(side > 0 ? -4.5 : -7.5, -2.6, 12, 5.2, 1.8);
      dark.addPath(tooth, turn);
      const light = new Path2D();
      light.roundRect(side > 0 ? -3.5 : -6.5, -1.9, 10, 1.7, 0.8);
      bright.addPath(light, turn);
    }
    pen.fillStyle = tone(settings.metal, 0.72);
    pen.fill(dark);
    pen.fillStyle = tone(settings.metal, 1.5);
    pen.fill(bright);
  }

  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      const before = pull;
      if (still) {
        pull = goal;
        open = goal === 1 && !drag ? 1 : 0;
      } else {
        pull = ease(pull, goal, drag?.moved ? 40 : 9, seconds);
        const wide = goal === 1 && !drag && pull > 0.96 ? 1 : 0;
        open = ease(open, wide, 7, seconds);
      }
      // A small click for every few teeth.
      heard += Math.abs(pull - before);
      if (heard > 0.07) {
        heard = 0;
        playSound('tick');
      }
      const done = open > 0.6;
      if (done !== told) {
        told = done;
        // Nobody should reach a link that is still covered.
        behind.inert = !done;
        settings.onOpenChange?.(done);
      }
      slider.style.transform = `translate(-50%, ${TOP + pull * (size.height - TOP - BOTTOM)}px)`;
      slider.setAttribute('aria-valuenow', String(Math.round(pull * 100)));

      pen.clearRect(0, 0, size.width, size.height);
      if (open < 1) {
        paintSide(pen, -1, size.width, size.height);
        paintSide(pen, 1, size.width, size.height);
      }
      const wide = goal === 1 && !drag ? 1 : 0;
      return pull !== goal || open !== wide;
    },
  });
  if (!stage) return null;
  const { signal } = stage;

  function send(next: number) {
    goal = settle(next);
    stage?.wake();
  }

  slider.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || drag) return;
      slider.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, from: pull, start: event.clientY, moved: false };
    },
    { signal },
  );
  slider.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== drag?.id) return;
      const way = event.clientY - drag.start;
      if (Math.abs(way) > 4) drag.moved = true;
      if (!drag.moved) return;
      const box = host.getBoundingClientRect();
      const scale = stage.size.height / (box.height || 1);
      const long = stage.size.height - TOP - BOTTOM;
      goal = Math.max(0, Math.min(1, drag.from + (way * scale) / long));
      stage.wake();
    },
    { signal },
  );
  const letGo = (event: PointerEvent) => {
    if (event.pointerId !== drag?.id) return;
    const { moved, from } = drag;
    drag = null;
    // A click runs it all the way, to the other end.
    if (moved) send(goal);
    else if (event.type === 'pointerup') send(from > 0.5 ? 0 : 1);
  };
  slider.addEventListener('pointerup', letGo, { signal });
  slider.addEventListener('pointercancel', letGo, { signal });
  slider.addEventListener(
    'keydown',
    (event) => {
      const next = {
        ArrowDown: goal + 0.1,
        ArrowRight: goal + 0.1,
        // From fully open, one step closes it far enough to stay.
        ArrowUp: Math.min(0.75, goal - 0.1),
        ArrowLeft: Math.min(0.75, goal - 0.1),
        Home: 0,
        End: 1,
        Enter: goal > 0.5 ? 0 : 1,
        ' ': goal > 0.5 ? 0 : 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      send(next);
    },
    { signal },
  );

  return {
    change(next: ZipperSettings) {
      settings = next;
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
