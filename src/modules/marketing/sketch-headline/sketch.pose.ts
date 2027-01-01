import { progress, type Actor, type Script } from './sketch.script';

/** How long a mascot takes to appear or leave, in milliseconds. */
const POP = 260;

export interface Pose {
  x: number;
  y: number;
  turn: number;
  /** 0 is gone, 1 is fully there. */
  shown: number;
  /** Swings between -1 and 1 while walking. */
  stride: number;
  ink: string;
}

const clamp = (value: number, limit = 1) => Math.max(-limit, Math.min(limit, value));

/** Where a mascot is at one moment, or nothing while it is away. */
export function poseAt(script: Script, actor: Actor, time: number): Pose | null {
  const mine = script.steps.filter((step) => step.actor === actor);
  const step = mine.find(({ start, end }) => time >= start && time <= end);
  const [first, final] = [mine[0], mine.at(-1)];
  if (!step || !first || !final) return null;
  const last = step.points.length - 1;
  const at = Math.floor(progress(step, time) * last);
  const point = step.points[at] ?? { x: 0, y: 0 };
  const ahead = step.points[Math.min(at + 6, last)] ?? point;
  const isWalking = step.width === 0;
  const stride = isWalking ? Math.sin(time / 65) : 0;
  return {
    x: point.x,
    y: point.y - Math.abs(stride) * 5,
    turn: clamp((ahead.x - point.x) / 12) * 8 + (isWalking ? 0 : Math.sin(time / 45) * 3),
    shown: clamp(Math.min((time - first.start) / POP, (final.end - time) / POP)),
    stride,
    ink: step.ink,
  };
}
