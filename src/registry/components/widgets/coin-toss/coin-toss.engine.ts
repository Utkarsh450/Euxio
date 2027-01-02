import { boxIn } from '@/registry/core/box';
import { createPaintLoop } from '@/registry/core/canvas';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import {
  aimOf,
  arcAt,
  fedOf,
  frontAfter,
  missOf,
  SLOW,
  type Face,
  type Spot,
} from './coin-toss.flight';
import { createCoinPainter, type Glitter } from './coin-toss.painter';

export interface TossSettings {
  words: string;
  /** Nobody can throw while a payment is on its way. */
  isBusy: boolean;
  onCaught: (id: string) => void;
}

type Mode = 'rests' | 'held' | 'flies' | 'falls' | 'gone' | 'comes';
const GRAVITY = 2300;
const TAU = Math.PI * 2;
const FAR = 0.6;
const nothing = {
  change: () => undefined,
  throwTo: () => false,
  spit: () => undefined,
  fresh: () => undefined,
  destroy: () => undefined,
};

/** The coin, and the faces that look at it. `host` holds them all. */
export function createToss(host: HTMLElement, first: TossSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute inset-y-0 z-10 h-full';
  const gl = canvas.getContext('webgl2', { antialias: false });
  const painter = gl && createCoinPainter(gl);
  const grip = host.querySelector<HTMLElement>('[data-grip]');
  if (!gl || !painter || !grip) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;

  const room = { width: 1, height: 1, sharp: 1 };
  /** Room on both sides for what flies wide. */
  let beside = 0;
  let home: Spot = { x: 0, y: 0 };
  let big = 50;
  let faces: Face[] = [];
  let time = 0;
  let mode: Mode = 'rests';
  /** Where it is. `deep` is 0 in front, and 1 at the wall with the faces. */
  const at = { x: 0, y: 0, deep: 0 };
  const speed = { x: 0, y: 0, deep: 0 };
  /** It tumbles around a line that lies in the picture. */
  const spin = { x: 1, y: 0, turn: 0, fast: 0 };
  const lean = { x: 0, y: 0 };
  let wobble = 0;
  let flight: {
    from: Spot;
    to: Spot;
    part: number;
    lasts: number;
    high: number;
    face: Face | null;
  } | null = null;
  let grab = { x: 0, y: 0 };
  let trail: { x: number; y: number; time: number }[] = [];
  let pointer: Spot | null = null;
  let glitter: Glitter[] = [];
  let seen = 1;
  let wanted: string | null = null;
  const open = new Map<string, number>();
  const gulp = new Map<string, number>();

  function measure() {
    room.width = Math.max(1, host.offsetWidth);
    room.height = Math.max(1, host.offsetHeight);
    room.sharp = Math.min(2, window.devicePixelRatio);
    // Never wider than the window, or the page would scroll sideways.
    const { left, right } = host.getBoundingClientRect();
    beside = Math.max(0, Math.min(90, left, document.documentElement.clientWidth - right));
    canvas.style.left = `${-beside}px`;
    canvas.style.width = `${room.width + beside * 2}px`;
    canvas.width = Math.round((room.width + beside * 2) * room.sharp);
    canvas.height = Math.round(room.height * room.sharp);
    const box = boxIn(host, grip?.getBoundingClientRect() ?? new DOMRect());
    home = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    big = box.width * 0.42;
    faces = [...host.querySelectorAll<HTMLElement>('[data-face]')].map((element) => {
      const one = boxIn(host, element.getBoundingClientRect());
      return {
        id: element.dataset.face ?? '',
        x: one.x + one.width / 2,
        y: one.y + one.height / 2,
        size: one.width,
      };
    });
  }
  const faceOf = (id: string) => faces.find((face) => face.id === id) ?? null;
  const elementOf = (id: string) =>
    host.querySelector<HTMLElement>(`[data-face="${CSS.escape(id)}"]`);

  function sprinkle(spot: Spot, count: number, fast: number, way = -Math.PI / 2, wide = Math.PI) {
    for (let i = 0; i < count; i += 1) {
      const turn = way + (Math.random() - 0.5) * 2 * wide;
      const quick = fast * (0.25 + Math.random() * 0.75);
      glitter.push({
        x: spot.x,
        y: spot.y,
        vx: Math.cos(turn) * quick,
        vy: Math.sin(turn) * quick,
        age: 0,
        lasts: 0.45 + Math.random() * 0.8,
        size: 4 + Math.random() * 12,
      });
    }
  }

  function toss(to: Spot, face: Face | null, fast: number) {
    const from = { x: at.x, y: at.y };
    const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const lasts = Math.max(0.34, Math.min(0.72, far / Math.max(fast, 620)));
    flight = { from, to, part: 0, lasts, high: 26 + lasts * 90, face };
    // It turns over toward where it flies.
    spin.x = -(to.y - from.y) / far;
    spin.y = (to.x - from.x) / far;
    spin.fast = TAU * (2.2 + Math.random() * 0.6) * (1 / lasts) * 0.72;
    mode = 'flies';
    playSound('whoosh');
  }
  function swallow(face: Face) {
    mode = 'gone';
    seen = 0;
    gulp.set(face.id, 1);
    sprinkle(face, 46, 330);
    playSound('pop');
    wanted = null;
    elementOf(face.id)?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.2, 0.86)', offset: 0.18 },
        { transform: 'scale(0.9, 1.14)', offset: 0.42 },
        { transform: 'scale(1.06, 0.96)', offset: 0.68 },
        { transform: 'scale(1)' },
      ],
      { duration: still ? 0 : 620, easing: 'ease-out' },
    );
    settings.onCaught(face.id);
  }

  function fly(seconds: number) {
    if (!flight) return;
    flight.part = Math.min(1, flight.part + seconds / flight.lasts);
    const now = arcAt(flight.from, flight.to, flight.part, flight.high);
    Object.assign(at, now);
    spin.turn += spin.fast * seconds;
    if (flight.part < 1) return;
    const { face, from, to, lasts } = flight;
    flight = null;
    if (face) {
      swallow(face);
      return;
    }
    // It hits the wall, and comes back down.
    mode = 'falls';
    playSound('tick', 4);
    sprinkle(at, 12, 190, Math.PI / 2, 1.2);
    speed.x = ((to.x - from.x) / lasts) * -0.18 + (home.x - at.x) * 0.5;
    speed.y = 60;
    speed.deep = -1.15;
    spin.fast *= -0.5;
  }
  function fall(seconds: number) {
    speed.y += GRAVITY * 0.62 * seconds;
    at.x += speed.x * seconds;
    at.y += speed.y * seconds;
    at.deep = Math.max(0, at.deep + speed.deep * seconds);
    spin.turn += spin.fast * seconds;
    const floor = home.y + big * 0.1;
    if (at.y < floor || speed.y < 0) return;
    at.y = floor;
    const hard = speed.y;
    speed.y *= -0.42;
    speed.x = (home.x - at.x) * 2.4;
    playSound('tick', Math.min(6, Math.round(hard / 200)));
    if (hard > 260) return;
    // Like every coin it ends in a wobble that gets faster and faster.
    mode = 'rests';
    wobble = 1;
  }
  function rest(seconds: number) {
    const stiff = mode === 'comes' ? 90 : 130;
    for (const axis of ['x', 'y'] as const) {
      speed[axis] += ((home[axis] - at[axis]) * stiff - speed[axis] * 17) * seconds;
      at[axis] += speed[axis] * seconds;
    }
    at.deep = near(at.deep, 0, seconds, 9);
    const goal = frontAfter(spin.turn - 0.02, 1);
    spin.turn = near(spin.turn, goal, seconds, 6);
    wobble = Math.max(0, wobble - seconds * 0.85);
  }
  function hold(seconds: number) {
    if (!pointer) return;
    const quick = 1 - Math.exp(-seconds * 30);
    const [x, y] = [pointer.x + grab.x - at.x, pointer.y + grab.y - at.y];
    at.x += x * quick;
    at.y += y * quick;
    at.deep = near(
      at.deep,
      Math.max(0, Math.min(0.55, ((home.y - at.y) / Math.max(1, home.y)) * 0.6)),
      seconds,
      12,
    );
    // It trails behind the fingers, and shows a little of its edge.
    lean.x = near(lean.x, Math.max(-0.9, Math.min(0.9, x * 0.05)), seconds, 14);
    lean.y = near(lean.y, Math.max(-0.9, Math.min(0.9, y * 0.05)), seconds, 14);
  }

  /** Its three directions in the room, after the tumble and the lean. */
  function turned(): number[] {
    const beat = wobble > 0 ? wobble ** 1.3 * 0.62 : 0;
    const around = time * (9 + (1 - wobble) * 46);
    const calm = mode === 'rests' ? 1 : 0;
    const a = lean.y + beat * Math.cos(around) + Math.sin(time * 0.9) * 0.09 * calm;
    const b = lean.x + beat * Math.sin(around) + Math.cos(time * 0.7) * 0.15 * calm;
    const { x, y, turn } = spin;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const tumble = (v: readonly [number, number, number]): [number, number, number] => {
      const along = (v[0] * x + v[1] * y) * (1 - c);
      return [
        v[0] * c + y * v[2] * s + x * along,
        v[1] * c - x * v[2] * s + y * along,
        v[2] * c + (x * v[1] - y * v[0]) * s,
      ];
    };
    const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
    return [
      ...tumble([cb, 0, -sb]),
      ...tumble([sb * sa, ca, cb * sa]),
      ...tumble([sb * ca, -sa, cb * ca]),
    ];
  }

  /** The faces follow the coin with their eyes, and open their mouths for it. */
  function watch(seconds: number) {
    for (const face of faces) {
      const element = elementOf(face.id);
      if (!element) continue;
      const far = Math.hypot(at.x - face.x, at.y - face.y) || 1;
      const isFor = flight?.face?.id === face.id || wanted === face.id;
      const isGone = mode === 'gone';
      const close =
        flight?.face?.id === face.id
          ? 0.4 + flight.part * 0.6
          : isFor
            ? 0.75
            : Math.max(0, 1 - far / 190) * 0.7;
      const now = near(open.get(face.id) ?? 0, isGone ? 0 : close, seconds, 15);
      open.set(face.id, now);
      const chew = Math.max(0, (gulp.get(face.id) ?? 0) - seconds * 1.4);
      gulp.set(face.id, chew);
      const look = isGone ? 0 : Math.min(1, far / 90);
      element.style.setProperty('--look-x', (((at.x - face.x) / far) * look).toFixed(3));
      element.style.setProperty('--look-y', (((at.y - face.y) / far) * look).toFixed(3));
      element.style.setProperty('--open', now.toFixed(3));
    }
  }

  function paint(seconds: number): boolean {
    if (gl?.isContextLost()) return false;
    time += seconds;
    const steps = Math.max(1, Math.ceil(seconds * 120));
    for (let i = 0; i < steps; i += 1) {
      const part = seconds / steps;
      if (mode === 'flies') fly(part);
      else if (mode === 'falls') fall(part);
      else if (mode === 'held') hold(part);
      else if (mode === 'rests' || mode === 'comes') rest(part);
    }
    if (mode !== 'held') {
      // At rest it tilts a little toward the pointer, and its light runs over it.
      const isNear = mode === 'rests' && pointer;
      const x = isNear ? Math.max(-1, Math.min(1, (pointer!.x - at.x) / 190)) * 0.5 : 0;
      const y = isNear ? Math.max(-1, Math.min(1, (pointer!.y - at.y) / 190)) * 0.5 : 0;
      lean.x = near(lean.x, x, seconds, 7);
      lean.y = near(lean.y, y, seconds, 7);
    }
    if (mode === 'flies' && Math.random() < seconds * 70) sprinkle(at, 1, 60);
    for (const bit of glitter) {
      bit.age += seconds;
      bit.vy += 560 * seconds;
      bit.vx *= Math.exp(-seconds * 1.9);
      bit.x += bit.vx * seconds;
      bit.y += bit.vy * seconds;
    }
    glitter = glitter.filter(({ age, lasts }) => age < lasts);
    if (mode !== 'gone') seen = near(seen, 1, seconds, 14);
    watch(seconds);
    painter?.paint(
      {
        x: at.x + beside,
        y: at.y,
        size: big * (1 - at.deep * FAR),
        turn: turned(),
        lift:
          mode === 'rests'
            ? 0.1
            : mode === 'held'
              ? 0.5
              : Math.min(1, 0.35 + Math.sin(at.deep * Math.PI) * 0.65),
        seen,
      },
      beside === 0 ? glitter : glitter.map((bit) => ({ ...bit, x: bit.x + beside })),
      { ...room, width: room.width + beside * 2 },
    );
    return !still || glitter.length > 0 || mode !== 'rests';
  }
  const loop = createPaintLoop(host, paint, 0.034);

  const sizes = new ResizeObserver(() => {
    const old = home;
    measure();
    at.x += home.x - old.x;
    at.y += home.y - old.y;
    paint(0);
    loop.wake();
  });
  sizes.observe(host);

  const placeOf = (event: PointerEvent): Spot => {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host);
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  };
  /** How fast the hand was in its last moments. */
  function flick(now: number): Spot {
    const recent = trail.filter((one) => now - one.time < 90);
    const [a, b] = [recent[0], recent.at(-1)];
    const seconds = a && b ? (b.time - a.time) / 1000 : 0;
    return a && b && seconds > 0.005
      ? { x: (b.x - a.x) / seconds, y: (b.y - a.y) / seconds }
      : { x: 0, y: 0 };
  }
  grip.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || settings.isBusy || (mode !== 'rests' && mode !== 'comes')) return;
      capturePointer(grip, event.pointerId);
      pointer = placeOf(event);
      grab = { x: at.x - pointer.x, y: at.y - pointer.y };
      trail = [{ ...pointer, time: event.timeStamp }];
      mode = 'held';
      wobble = 0;
      spin.turn = 0;
      loop.wake();
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      pointer = placeOf(event);
      if (mode !== 'held') return;
      trail.push({ ...pointer, time: event.timeStamp });
      if (trail.length > 24) trail.shift();
      const way = flick(event.timeStamp);
      const isQuick = Math.hypot(way.x, way.y) > SLOW * 0.6 && way.y < 0;
      wanted = (fedOf(at, faces) ?? (isQuick ? aimOf(at, way, faces) : null))?.id ?? null;
    },
    { signal },
  );
  host.addEventListener('pointerleave', () => mode !== 'held' && (pointer = null), { signal });
  for (const name of ['pointerup', 'pointercancel'] as const)
    grip.addEventListener(
      name,
      (event) => {
        if (mode !== 'held') return;
        const way = flick(event.timeStamp);
        const fast = Math.hypot(way.x, way.y);
        const fed = fedOf(at, faces);
        wanted = null;
        if (fed) toss(fed, fed, 400);
        else if (name === 'pointerup' && fast > SLOW && way.y < -SLOW * 0.35) {
          const face = aimOf(at, way, faces);
          toss(face ?? missOf(at, way, room.width), face, fast);
        } else {
          mode = 'rests';
          speed.x = way.x * 0.3;
          speed.y = way.y * 0.3;
        }
      },
      { signal },
    );

  measure();
  Object.assign(at, { ...home, deep: 0 });
  const mint = () => painter.strike(settings.words, getComputedStyle(host).fontFamily);
  mint();
  void document.fonts?.ready.then(() => {
    if (!signal.aborted) mint();
    loop.wake();
  });

  return {
    change(next: TossSettings) {
      const isNew = next.words !== settings.words;
      settings = next;
      if (isNew) {
        mint();
        // A new amount is a new coin: it spins once.
        if (mode === 'rests' && !still) spin.turn -= TAU;
      }
      loop.wake();
    },
    /** For a press on a face. Returns false when it cannot be thrown now. */
    throwTo(id: string): boolean {
      const face = faceOf(id);
      if (!face || settings.isBusy || (mode !== 'rests' && mode !== 'comes')) return false;
      if (still) swallow(face);
      else toss(face, face, 760);
      loop.wake();
      return true;
    },
    /** It did not work: the face gives the coin back. */
    spit(id: string) {
      const face = faceOf(id);
      if (!face) return;
      Object.assign(at, { x: face.x, y: face.y + face.size * 0.2, deep: 1 });
      seen = 1;
      speed.x = (home.x - face.x) * 1.1;
      speed.y = -220;
      speed.deep = -1.5;
      Object.assign(spin, { x: 1, y: 0, turn: 0, fast: -15 });
      mode = still ? 'rests' : 'falls';
      gulp.set(id, 0);
      open.set(id, 1);
      playSound('off');
      loop.wake();
    },
    /** The next coin comes up from below. */
    fresh() {
      Object.assign(at, { x: home.x, y: still ? home.y : room.height + big * 1.3, deep: 0 });
      Object.assign(speed, { x: 0, y: 0, deep: 0 });
      Object.assign(spin, { x: 0, y: 1, turn: still ? 0 : -TAU, fast: 0 });
      seen = 1;
      wobble = 0;
      mode = 'rests';
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
