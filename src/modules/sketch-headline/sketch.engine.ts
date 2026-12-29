import { press, rub } from './sketch.crayon';
import type { Box } from './sketch.path';
import { poseAt } from './sketch.pose';
import { actors, progress, writeScript, type Actor, type Mark, type Script } from './sketch.script';

export interface SketchParts {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  words: Record<Mark, HTMLElement>;
  mascots: Record<Actor, HTMLElement>;
}

/** Plays the drawing over and over while it is on screen. Returns a function that stops it. */
export function playSketch({ stage, canvas, words, mascots }: SketchParts, isStill: boolean) {
  const pen = canvas.getContext('2d');
  if (!pen) return () => {};
  let script: Script | undefined;
  let time = 0;
  let last = 0;
  let frame = 0;

  /** Draws everything that happens between two moments. */
  function paint(from: number, to: number) {
    if (!pen || !script) return;
    for (const step of script.steps) {
      if (step.width === 0 || step.start > to || step.end < from) continue;
      const isErasing = step.actor === 'eraser';
      pen.globalCompositeOperation = isErasing ? 'destination-out' : 'source-over';
      pen.fillStyle = step.ink;
      const place = (moment: number) =>
        Math.floor(progress(step, moment) * (step.points.length - 1));
      for (let at = place(from); at <= place(to); at += 1) {
        const point = step.points[at];
        // The hand never presses equally hard.
        const pressure = 0.88 + 0.12 * Math.sin(at / 17);
        if (point) (isErasing ? rub : press)(pen, point, (step.width / 2) * pressure);
      }
    }
  }

  function moveMascots() {
    for (const actor of actors) {
      const { style } = mascots[actor];
      const pose = script && poseAt(script, actor, time);
      style.opacity = String(pose?.shown ?? 0);
      if (!pose) continue;
      style.setProperty('--ink', pose.ink);
      style.setProperty('--stride', String(pose.stride));
      style.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${pose.turn}deg) scale(${0.5 + pose.shown * 0.5})`;
    }
  }

  /** Measures the words again and redraws the picture up to now. */
  function measure() {
    const { left, top, width, height } = stage.getBoundingClientRect();
    if (!pen || width === 0) return;
    const box = (node: HTMLElement): Box => {
      const rect = node.getBoundingClientRect();
      return { x: rect.left - left, y: rect.top - top, width: rect.width, height: rect.height };
    };
    script = writeScript(
      { ring: box(words.ring), arrow: box(words.arrow), line: box(words.line) },
      width,
    );
    // Without motion, only the finished drawing is shown.
    if (isStill) time = script.drawn;
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    pen.scale(ratio, ratio);
    paint(0, time);
    moveMascots();
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const before = time;
    time += last === 0 ? 0 : Math.min(50, now - last);
    last = now;
    if (!pen || !script) return;
    if (time >= script.length) {
      time = 0;
      pen.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      paint(before, time);
    }
    moveMascots();
  }

  const resized = new ResizeObserver(measure);
  resized.observe(stage);
  // Off screen it rests, and later carries on from the same moment.
  const view = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!isStill && entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(tick);
  });
  view.observe(stage);

  return () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    view.disconnect();
  };
}
