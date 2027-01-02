import { linkProgram } from '@/registry/core/webgl';
import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import { ballOf, lettersOf, shareOut, spotsOf } from './glyph-sphere.places';
import {
  glyphFragment,
  glyphVertex,
  haloFragment,
  haloVertex,
  RIPPLES,
  ROW,
} from './glyph-sphere.shader';

export interface SphereSettings {
  glyphs: string;
  color: string;
  count: number;
  speed: number;
  /** What it spells now, or nothing: then it is a ball. */
  word: string | null;
}
type Vec = readonly [number, number, number];

const CELL = 64;
/** Seconds from the ball to the word, and back. */
const SPELLS = 1.35;
const nothing = { change: () => undefined, wasDragged: () => false, destroy: () => undefined };

/** All letters on one picture, each in its own field. */
function pictureOf(letters: readonly string[], font: string) {
  const canvas = document.createElement('canvas');
  canvas.width = CELL * ROW;
  canvas.height = CELL * ROW;
  const pen = canvas.getContext('2d');
  if (!pen) return canvas;
  pen.font = `600 ${CELL * 0.74}px ${font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillStyle = '#ffffff';
  for (const [i, letter] of letters.entries())
    pen.fillText(
      letter,
      ((i % ROW) + 0.5) * CELL,
      (Math.floor(i / ROW) + 0.54) * CELL,
      CELL * 0.92,
    );
  return canvas;
}

/** Columns of a turn: first around the upright axis, then tipped. */
function turnOf(yaw: number, tip: number): readonly [Vec, Vec, Vec] {
  const [cy, sy, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip)];
  return [
    [cy, sy * st, -sy * ct],
    [0, ct, st],
    [sy, -cy * st, cy * ct],
  ];
}
/** From the room back to the ball. */
const unturned = (turn: readonly [Vec, Vec, Vec], [x, y, z]: Vec): Vec => {
  const part = (way: Vec) => way[0] * x + way[1] * y + way[2] * z;
  return [part(turn[0]), part(turn[1]), part(turn[2])];
};

/** A ball of characters. It turns, ripples, and can spell. */
export function createSphere(host: HTMLElement, first: SphereSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className =
    'pointer-events-none absolute inset-0 size-full text-foreground transition-[color] duration-75';
  const gl = canvas.getContext('webgl2', { antialias: false });
  const glyphs = gl && linkProgram(gl, glyphVertex, glyphFragment);
  const halo = gl && linkProgram(gl, haloVertex, haloFragment);
  if (!gl || !glyphs || !halo) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  const [balls, words, chances, letters] = [
    gl.createBuffer(),
    gl.createBuffer(),
    gl.createBuffer(),
    gl.createTexture(),
  ];
  const body = gl.createVertexArray();
  const none = gl.createVertexArray();
  gl.bindVertexArray(body);
  for (const [place, [buffer, size]] of (
    [
      [balls, 3],
      [words, 2],
      [chances, 3],
    ] as const
  ).entries()) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
  }
  const size = { width: 1, height: 1, pixel: 1, ball: 100 };
  let different = 1;
  let small = 8;
  let time = 20;
  let yaw = 0.4;
  let tip = 0.28;
  const spin = { yaw: 0, tip: 0 };
  /** From 0, a ball, to 1, a word. */
  let spelled = first.word ? 1 : 0;
  let ripples = Array.from({ length: RIPPLES }, () => ({ at: [0, 0, 1] as Vec, age: 9 }));
  let calm = 0;
  let ink = rgbOf(getComputedStyle(canvas).color);
  const pointer = { x: 0, y: 0, much: 0, isHere: false };
  let hand: { x: number; y: number; time: number; far: number } | null = null;
  let wasDragged = false;
  let laid = 0;

  const fontOf = () => getComputedStyle(host).fontFamily;
  function fill() {
    const { count } = settings;
    laid = count;
    gl?.bindBuffer(gl.ARRAY_BUFFER, balls);
    gl?.bufferData(gl.ARRAY_BUFFER, ballOf(count), gl.STATIC_DRAW);
    gl?.bindBuffer(gl.ARRAY_BUFFER, chances);
    gl?.bufferData(
      gl.ARRAY_BUFFER,
      Float32Array.from({ length: count * 3 }, () => Math.random()),
      gl.STATIC_DRAW,
    );
    // Everybody needs a place in a word before there is one.
    gl?.bindBuffer(gl.ARRAY_BUFFER, words);
    gl?.bufferData(gl.ARRAY_BUFFER, new Float32Array(count * 2), gl.STATIC_DRAW);
  }
  function write() {
    const all = lettersOf(settings.glyphs);
    different = all.length;
    gl?.bindTexture(gl.TEXTURE_2D, letters);
    gl?.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictureOf(all, fontOf()));
    gl?.generateMipmap(gl.TEXTURE_2D);
    gl?.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  /** Gives everybody a place in the word. */
  function spell(word: string) {
    const wide = Math.min(size.width * 0.9, 680);
    // As close together as they have to be, so that all of them find room.
    let step = 15;
    let spots = spotsOf(word, fontOf(), wide, step);
    for (
      let tries = 0;
      tries < 4 && step > 3.6 && spots.length < settings.count * 0.92;
      tries += 1
    ) {
      step *= Math.min(0.95, Math.sqrt(Math.max(1, spots.length) / settings.count));
      spots = spotsOf(word, fontOf(), wide, Math.max(3.6, step));
    }
    small = Math.max(6, step * 1.72);
    gl?.bindBuffer(gl.ARRAY_BUFFER, words);
    gl?.bufferData(gl.ARRAY_BUFFER, shareOut(spots, settings.count), gl.STATIC_DRAW);
  }
  /** Where on the ball the pointer is, seen from the front. Outside it is pulled to the rim. */
  function touched(): Vec {
    const [x, y] = [pointer.x / size.ball, pointer.y / size.ball];
    const far = Math.hypot(x, y);
    return far < 0.98
      ? [x, y, Math.sqrt(1 - far * far)]
      : [(x / far) * 0.98, (y / far) * 0.98, 0.2];
  }
  function ripple() {
    const at = unturned(turnOf(yaw, tip), touched());
    ripples = [{ at, age: 0 }, ...ripples.slice(0, RIPPLES - 1)];
  }

  function paint(seconds: number): boolean {
    if (!gl || !glyphs || !halo || gl.isContextLost()) return false;
    time += still ? 0 : seconds;
    const goal = settings.word ? 1 : 0;
    spelled = still
      ? goal
      : goal > spelled
        ? Math.min(1, spelled + seconds / SPELLS)
        : Math.max(0, spelled - seconds / SPELLS);
    if (!hand) {
      yaw += (still ? 0 : settings.speed * 0.2 * seconds) + spin.yaw * seconds;
      tip += spin.tip * seconds;
      const slows = Math.exp(-seconds * 1.7);
      spin.yaw *= slows;
      spin.tip *= slows;
      tip = near(tip, 0.28, seconds, 0.35);
    }
    for (const one of ripples) one.age += seconds;
    const isOver = pointer.isHere && Math.hypot(pointer.x, pointer.y) < size.ball * 1.08;
    pointer.much = near(pointer.much, isOver && spelled < 0.1 ? 1 : 0, seconds, 8);
    calm -= seconds;
    const turn = turnOf(yaw, tip);
    const spot = touched();
    const color = rgbOf(settings.color);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(none);
    gl.useProgram(halo.program);
    gl.uniform2f(halo.at('uView'), size.width, size.height);
    gl.uniform1f(halo.at('uBall'), size.ball);
    gl.uniform3f(halo.at('uColor'), ...color);
    gl.uniform3f(halo.at('uSpot'), spot[0], spot[1], pointer.much);
    gl.uniform1f(halo.at('uMuch'), 1 - spelled);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindVertexArray(body);
    gl.useProgram(glyphs.program);
    gl.bindTexture(gl.TEXTURE_2D, letters);
    const { at } = glyphs;
    gl.uniform2f(at('uView'), size.width, size.height);
    gl.uniformMatrix3fv(at('uTurn'), false, turn.flat());
    gl.uniform1f(at('uTime'), time);
    gl.uniform1f(at('uWord'), spelled);
    gl.uniform1f(at('uBall'), size.ball);
    gl.uniform1f(at('uPixel'), size.pixel);
    gl.uniform1f(at('uCount'), different);
    gl.uniform1f(at('uSize'), (size.ball * 4.1) / Math.sqrt(settings.count));
    gl.uniform1f(at('uSmall'), small);
    gl.uniform1f(at('uBreath'), still ? 0 : 1);
    gl.uniform4f(at('uPointer'), ...spot, pointer.much);
    gl.uniform4fv(
      at('uRipples[0]'),
      ripples.flatMap(({ at: where, age }) => [...where, age]),
    );
    gl.uniform3f(at('uInk'), ...ink);
    gl.uniform3f(at('uColor'), ...color);
    // First the far side, then the near one over it.
    for (const back of [1, 0]) {
      gl.uniform1f(at('uBack'), back);
      gl.drawArrays(gl.POINTS, 0, settings.count);
    }
    return !still;
  }
  const loop = createPaintLoop(host, paint);

  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.clientWidth);
    size.height = Math.max(1, host.clientHeight);
    size.pixel = Math.min(2, window.devicePixelRatio);
    size.ball = Math.min(size.width, size.height) * 0.37;
    canvas.width = Math.round(size.width * size.pixel);
    canvas.height = Math.round(size.height * size.pixel);
    if (settings.word) spell(settings.word);
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  function placeOf(event: PointerEvent) {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host);
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (box.top + box.height / 2 - event.clientY) / scale,
    };
  }
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      capturePointer(host, event.pointerId);
      const spot = placeOf(event);
      Object.assign(pointer, spot);
      hand = { ...spot, time: event.timeStamp, far: 0 };
      wasDragged = false;
      Object.assign(spin, { yaw: 0, tip: 0 });
      if (spelled < 0.1) ripple();
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      const spot = placeOf(event);
      const moved = Math.hypot(spot.x - pointer.x, spot.y - pointer.y);
      const isNew = !pointer.isHere;
      Object.assign(pointer, spot, { isHere: event.pointerType === 'mouse' || hand !== null });
      // A quick hand leaves waves behind.
      if (
        !hand &&
        !isNew &&
        moved > 15 &&
        calm < 0 &&
        spelled < 0.1 &&
        Math.hypot(spot.x, spot.y) < size.ball
      ) {
        calm = 0.3;
        ripple();
      }
      if (!hand) return;
      const [x, y] = [spot.x - hand.x, spot.y - hand.y];
      const seconds = Math.max(0.004, (event.timeStamp - hand.time) / 1000);
      hand = { ...spot, time: event.timeStamp, far: hand.far + Math.hypot(x, y) };
      if (hand.far > 6) wasDragged = true;
      if (!wasDragged || spelled > 0.5) return;
      const [byYaw, byTip] = [x / size.ball, -y / size.ball];
      yaw += byYaw;
      tip = Math.max(-1.3, Math.min(1.3, tip + byTip));
      spin.yaw = spin.yaw * 0.5 + (byYaw / seconds) * 0.5;
      spin.tip = spin.tip * 0.5 + (byTip / seconds) * 0.5;
      if (still) paint(0);
    },
    { signal },
  );
  for (const name of ['pointerup', 'pointercancel'] as const)
    host.addEventListener(
      name,
      (event) => {
        hand = null;
        if (event.pointerType !== 'mouse') pointer.isHere = false;
      },
      { signal },
    );
  host.addEventListener('pointerleave', () => (pointer.isHere = false), { signal });
  canvas.addEventListener(
    'transitionend',
    () => {
      ink = rgbOf(getComputedStyle(canvas).color);
      paint(0);
      loop.wake();
    },
    { signal },
  );

  fill();
  write();
  if (first.word) spell(first.word);
  void document.fonts?.ready.then(() => {
    if (signal.aborted) return;
    write();
    paint(0);
  });

  return {
    change(next: SphereSettings) {
      const old = settings;
      settings = next;
      if (next.count !== laid) fill();
      if (next.glyphs !== old.glyphs) write();
      if (next.word && (next.word !== old.word || next.count !== old.count)) spell(next.word);
      if (next.word !== old.word) playSound(next.word ? 'whoosh' : 'pop');
      paint(0);
      loop.wake();
    },
    /** Whether the last press turned the ball. Then it was no click. */
    wasDragged: () => wasDragged,
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
