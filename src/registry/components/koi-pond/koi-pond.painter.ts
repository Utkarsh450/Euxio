/* oxlint-disable unicorn/no-array-fill-with-reference-type -- it takes the fill of a canvas for the fill of an array */
import { girth, type Koi, type Point } from './koi-pond.motion';

export interface Coat {
  body: string;
  spots: string;
  fins: string;
  /** Where the spots begin and end along the body, and to which side they lean. */
  marks: readonly { from: number; to: number; side: number }[];
}

/** A direction along the body and the one across it. */
function frameAt(spine: readonly Point[], at: number) {
  const here = spine[at] ?? { x: 0, y: 0 };
  const before = spine[Math.max(0, at - 1)] ?? here;
  const after = spine[Math.min(spine.length - 1, at + 1)] ?? here;
  const far = Math.hypot(before.x - after.x, before.y - after.y) || 1;
  const x = (before.x - after.x) / far;
  const y = (before.y - after.y) / far;
  return { here, x, y };
}

/** A smooth closed line through points. */
function round(path: Path2D, points: readonly Point[]) {
  const last = points.at(-1);
  const first = points[0];
  if (!last || !first) return;
  path.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
  for (const [at, point] of points.entries()) {
    const next = points[(at + 1) % points.length] ?? point;
    path.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
  }
  path.closePath();
}

function strip(spine: readonly Point[], gap: number, from: number, to: number, near = -1, off = 1) {
  const left: Point[] = [];
  const right: Point[] = [];
  for (let at = from; at <= to; at += 1) {
    const { here, x, y } = frameAt(spine, at);
    const wide = girth(at) * gap;
    left.push({ x: here.x - y * wide * near, y: here.y + x * wide * near });
    right.push({ x: here.x - y * wide * off, y: here.y + x * wide * off });
  }
  return [...left, ...right.toReversed()];
}

function fin(
  spine: readonly Point[],
  gap: number,
  at: number,
  side: number,
  long: number,
  beat: number,
) {
  const { here, x, y } = frameAt(spine, at);
  const wide = girth(at) * gap * 0.8;
  const [outX, outY] = [-y * side, x * side];
  const root = { x: here.x + outX * wide, y: here.y + outY * wide };
  const open = 0.75 + beat * 0.25;
  const path = new Path2D();
  path.moveTo(root.x + x * gap * 0.8, root.y + y * gap * 0.8);
  const tip = {
    x: root.x + outX * long * open - x * long * 0.75,
    y: root.y + outY * long * open - y * long * 0.75,
  };
  path.quadraticCurveTo(root.x + outX * long * 0.8, root.y + outY * long * 0.8, tip.x, tip.y);
  path.quadraticCurveTo(
    root.x - x * long * 0.7 + outX * long * 0.1,
    root.y - y * long * 0.7 + outY * long * 0.1,
    root.x - x * gap * 0.6,
    root.y - y * gap * 0.6,
  );
  path.closePath();
  return path;
}

function tail(spine: readonly Point[], gap: number, stroke: number) {
  const end = spine.length - 1;
  const { here, x, y } = frameAt(spine, end);
  const sway = Math.sin(stroke - 3.4) * 0.5;
  const path = new Path2D();
  path.moveTo(here.x + x * gap, here.y + y * gap);
  for (const side of [1, -1]) {
    const turn = Math.atan2(-y, -x) + side * 0.42 + sway;
    const long = gap * 4.4;
    const tip = { x: here.x + Math.cos(turn) * long, y: here.y + Math.sin(turn) * long };
    const bend = turn + side * 0.5;
    path.quadraticCurveTo(
      here.x + Math.cos(bend) * long * 0.55,
      here.y + Math.sin(bend) * long * 0.55,
      tip.x,
      tip.y,
    );
    const middle = Math.atan2(-y, -x) + sway * 0.8;
    path.quadraticCurveTo(
      here.x + Math.cos(turn - side * 0.25) * long * 0.6,
      here.y + Math.sin(turn - side * 0.25) * long * 0.6,
      here.x + Math.cos(middle) * gap * 1.7,
      here.y + Math.sin(middle) * gap * 1.7,
    );
  }
  path.closePath();
  return path;
}

export function paintKoi(pen: CanvasRenderingContext2D, koi: Koi, coat: Coat, gap: number) {
  const { spine, stroke } = koi;
  const beat = Math.sin(stroke * 0.5);
  const body = new Path2D();
  round(body, strip(spine, gap, 0, spine.length - 1));
  const fins = [
    fin(spine, gap, 3, 1, gap * 3.3, beat),
    fin(spine, gap, 3, -1, gap * 3.3, -beat),
    fin(spine, gap, 8, 1, gap * 1.9, -beat),
    fin(spine, gap, 8, -1, gap * 1.9, beat),
    tail(spine, gap, stroke),
  ];

  // The shadow on the ground shows how deep the water is.
  pen.save();
  pen.translate(gap * 1.1, gap * 2.2);
  pen.fillStyle = 'rgb(0 25 35 / 0.13)';
  pen.fill(body);
  for (const path of fins) pen.fill(path);
  pen.restore();

  pen.fillStyle = coat.fins;
  for (const path of fins) pen.fill(path);
  pen.fillStyle = coat.body;
  pen.fill(body);

  pen.save();
  pen.clip(body);
  pen.fillStyle = coat.spots;
  for (const { from, to, side } of coat.marks) {
    const mark = new Path2D();
    round(mark, strip(spine, gap, from, to, side < 0 ? -1.3 : -0.55, side > 0 ? 1.3 : 0.55));
    pen.fill(mark);
  }
  // A soft light along the back.
  pen.strokeStyle = 'rgb(255 255 255 / 0.34)';
  pen.lineWidth = gap * 0.5;
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.beginPath();
  for (const { x, y } of spine.slice(2, 11)) pen.lineTo(x - gap * 0.35, y - gap * 0.45);
  pen.stroke();
  pen.restore();
  pen.lineWidth = 0.75;
  pen.strokeStyle = 'rgb(20 50 60 / 0.2)';
  pen.stroke(body);

  const head = frameAt(spine, 1);
  pen.fillStyle = '#14242b';
  for (const side of [1, -1]) {
    const wide = girth(1) * gap * 0.74 * side;
    pen.beginPath();
    pen.arc(head.here.x - head.y * wide, head.here.y + head.x * wide, gap * 0.2, 0, Math.PI * 2);
    pen.fill();
  }
}
