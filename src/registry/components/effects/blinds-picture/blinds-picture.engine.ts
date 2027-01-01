import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { newSlats, peek, rollOver, turnSlat, type Slat } from './blinds-picture.motion';

export interface BlindsSettings {
  slats: number;
  direction: 'vertical' | 'horizontal';
  onTurn?: ((turned: boolean) => void) | undefined;
}

export function createBlinds({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<BlindsSettings>) {
  const root = host.parentElement;
  const [front, back] = root ? [...root.querySelectorAll('img')] : [];
  if (!root || !front || !back) return null;
  let settings = first;
  let slats: Slat[] = newSlats(first.slats);
  let turned = false;
  /** Where the hand is across the slats, from 0 to 1. */
  let hand: number | null = null;

  function paintSlat(
    pen: CanvasRenderingContext2D,
    slat: Slat,
    at: number,
    long: number,
    high: number,
  ) {
    const wide = long / slats.length;
    const middle = (at + 0.5) * wide;
    const cos = Math.cos(slat.angle);
    const image = cos >= 0 ? front : back;
    if (!image?.naturalWidth) return;
    const part = Math.abs(cos);
    if (part < 0.012) return;
    const { width, height } = stage?.size ?? { width: 1, height: 1 };
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const [fullWide, fullHigh] = [image.naturalWidth * scale, image.naturalHeight * scale];
    pen.save();
    // Everything is drawn as for upright slats. Lying ones only swap the two axes.
    const upright = settings.direction === 'vertical';
    if (upright) {
      pen.translate(middle, 0);
      pen.scale(part, 1);
      pen.translate(-middle, 0);
      pen.beginPath();
      pen.rect(middle - wide / 2 - 0.3, 0, wide + 0.6, high);
    } else {
      pen.translate(0, middle);
      pen.scale(1, part);
      pen.translate(0, -middle);
      pen.beginPath();
      pen.rect(0, middle - wide / 2 - 0.3, high, wide + 0.6);
    }
    pen.clip();
    pen.drawImage(image, (width - fullWide) / 2, (height - fullHigh) / 2, fullWide, fullHigh);
    // One side turns into the light, the other out of it.
    const lean = Math.sin(slat.angle) * Math.sign(cos);
    if (Math.abs(lean) > 0.004) {
      const [from, to] = [middle - wide / 2, middle + wide / 2];
      const light = upright
        ? pen.createLinearGradient(from, 0, to, 0)
        : pen.createLinearGradient(0, from, 0, to);
      const [bright, dark] = [Math.abs(lean) * 0.28, Math.abs(lean) * 0.62];
      light.addColorStop(lean > 0 ? 0 : 1, `rgb(255 255 255 / ${bright})`);
      light.addColorStop(lean > 0 ? 1 : 0, `rgb(0 0 0 / ${dark})`);
      pen.fillStyle = light;
      pen.fillRect(0, 0, width, height);
    }
    pen.restore();
  }

  const stage = createCanvasStage(host, canvas, {
    paint(seconds) {
      if (!stage) return false;
      const { pen, size } = stage;
      const upright = settings.direction === 'vertical';
      const [long, high] = upright ? [size.width, size.height] : [size.height, size.width];
      let moving = false;
      for (const [at, slat] of slats.entries()) {
        if (still) slat.angle = slat.goal;
        else if (turnSlat(slat, peek(at, slats.length, hand), seconds)) moving = true;
      }
      pen.clearRect(0, 0, size.width, size.height);
      for (const [at, slat] of slats.entries()) paintSlat(pen, slat, at, long, high);
      return moving;
    },
  });
  if (!stage) return null;
  const { signal } = stage;
  // The pictures may arrive later than this.
  for (const image of [front, back]) image.addEventListener('load', stage.wake, { signal });

  const across = (event: MouseEvent) => {
    const box = root.getBoundingClientRect();
    return settings.direction === 'vertical'
      ? (event.clientX - box.left) / (box.width || 1)
      : (event.clientY - box.top) / (box.height || 1);
  };
  if (!still) {
    root.addEventListener(
      'pointermove',
      (event) => {
        // A finger covers what it would open.
        if (event.pointerType === 'touch') return;
        hand = across(event);
        stage.wake();
      },
      { signal, passive: true },
    );
    const leave = () => {
      hand = null;
      stage.wake();
    };
    root.addEventListener('pointerleave', leave, { signal });
    root.addEventListener('pointercancel', leave, { signal });
  }
  root.addEventListener(
    'click',
    (event) => {
      turned = !turned;
      root.setAttribute('aria-pressed', String(turned));
      // Always onward, never back, also when it is hit in the middle of a turn.
      const goal = Math.max(...slats.map((slat) => slat.goal)) + Math.PI;
      rollOver(slats, event.detail > 0 ? across(event) : 0, goal);
      playSound('whoosh');
      settings.onTurn?.(turned);
      stage.wake();
    },
    { signal },
  );

  return {
    change(next: BlindsSettings) {
      if (next.slats !== settings.slats) slats = newSlats(next.slats, turned ? Math.PI : 0);
      settings = next;
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
