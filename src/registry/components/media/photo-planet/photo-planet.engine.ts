import { createPaintLoop, rgbOf } from '@/registry/core/canvas';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near, swing } from '@/registry/core/stage-loop';
import { createPictures, linkProgram, type Pictures } from '@/registry/core/webgl';
import { facing, hitAt, pointOf, tilesOf, turned, turnOf, type Tile } from './photo-planet.places';
import { airFragment, airVertex, BENDS, tileFragment, tileVertex } from './photo-planet.shader';
import type { PlanetPicture } from './photo-planet.types';

export interface PlanetSettings {
  pictures: readonly PlanetPicture[];
  speed: number;
  /** The picture that is in front, or null. */
  picked: number | null;
  onPress: (picture: number | null) => void;
}
const SHEET = { width: 640, height: 640 };

const nothing = { change: () => undefined, destroy: () => undefined };

function meshOf() {
  const spots: number[] = [];
  const faces: number[] = [];
  for (let y = 0; y <= BENDS; y += 1)
    for (let x = 0; x <= BENDS; x += 1) {
      spots.push(x / BENDS, y / BENDS);
      if (x === BENDS || y === BENDS) continue;
      const at = y * (BENDS + 1) + x;
      faces.push(at, at + 1, at + BENDS + 2, at, at + BENDS + 2, at + BENDS + 1);
    }
  return { spots: new Float32Array(spots), faces: new Uint16Array(faces) };
}

/** A planet of pictures, and the one that came off. */
export function createPlanet(host: HTMLElement, first: PlanetSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute inset-0 size-full';
  const gl = canvas.getContext('webgl2', { antialias: true });
  const skin = gl && linkProgram(gl, tileVertex, tileFragment);
  const air = gl && linkProgram(gl, airVertex, airFragment);
  if (!gl || !skin || !air) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  const mesh = meshOf();
  const body = gl.createVertexArray();
  const none = gl.createVertexArray();
  gl.bindVertexArray(body);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.spots, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.faces, gl.STATIC_DRAW);
  const own = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, own);
  for (const [place, count, from] of [
    [1, 4, 0],
    [2, 3, 16],
  ] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, 28, from);
    gl.vertexAttribDivisor(place, 1);
  }
  gl.bindVertexArray(null);

  const size = { width: 1, height: 1, pixel: 1, ball: 100 };
  let tiles: Tile[] = [];
  /** For each tile: how far it has come off, and how high it stands. */
  let peels: number[] = [];
  let rises: number[] = [];
  let sheets: Pictures | null = null;
  let ready = 0;
  let seen = 0;
  let chosen = -1;
  let over = -1;
  const yaw = { at: 0.3, speed: 0 };
  const tip = { at: 0.24, speed: 0 };
  const goal = { yaw: 0, tip: 0 };
  const away = { at: 0, speed: 0 };
  let hand: { x: number; y: number; time: number; far: number } | null = null;
  let pointer: { x: number; y: number } | null = null;

  function load() {
    sheets?.destroy();
    ready = 0;
    tiles = tilesOf(Math.max(1, settings.pictures.length));
    peels = tiles.map(() => 0);
    rises = tiles.map(() => 0);
    chosen = -1;
    if (!gl) return;
    sheets = createPictures(
      gl,
      settings.pictures.map(({ src }) => src),
      SHEET,
      () => {
        ready += 1;
        loop.wake();
      },
    );
  }
  /** The tile with this picture that is nearest to you. */
  function nearest(picture: number): number {
    const turn = turnOf(yaw.at, tip.at);
    let best = -1;
    let most = -2;
    for (const [i, tile] of tiles.entries()) {
      if (tile.picture !== picture) continue;
      const [, , z] = turned(turn, pointOf(tile));
      if (z > most) [best, most] = [i, z];
    }
    return best;
  }
  function pick(picture: number | null) {
    if (picture === null) {
      chosen = -1;
      return;
    }
    // Pressed by hand, it is the one under the finger. Otherwise the nearest.
    const isUnder = over >= 0 && tiles[over]?.picture === picture;
    chosen = isUnder ? over : nearest(picture);
    const tile = tiles[chosen];
    if (tile) Object.assign(goal, facing(tile, yaw.at));
  }
  const find = (spot: { x: number; y: number }) =>
    hitAt(tiles, turnOf(yaw.at, tip.at), spot.x / size.ball / 1.05, spot.y / size.ball / 1.05);

  function paint(seconds: number): boolean {
    if (!gl || !skin || !air || gl.isContextLost()) return false;
    const isPicked = chosen >= 0;
    if (ready >= Math.min(3, settings.pictures.length))
      seen = still ? 1 : near(seen, 1, seconds, 3.5);
    if (isPicked) {
      if (still) {
        yaw.at = goal.yaw;
        tip.at = goal.tip;
      } else {
        swing(yaw, goal.yaw, seconds, { stiff: 46, calm: 12 });
        swing(tip, goal.tip, seconds, { stiff: 46, calm: 12 });
      }
    } else if (!hand) {
      yaw.at += (still ? 0 : settings.speed * 0.13 * seconds) + yaw.speed * seconds;
      tip.at += tip.speed * seconds;
      const slows = Math.exp(-seconds * 1.5);
      yaw.speed *= slows;
      tip.speed *= slows;
      if (!still) tip.at = near(tip.at, 0.24, seconds, 0.3);
    }
    if (still) away.at = Number(isPicked);
    else swing(away, Number(isPicked), seconds, { stiff: 60, calm: 14 });
    over = pointer && !isPicked && !hand ? find(pointer) : isPicked ? chosen : -1;
    if (pointer) host.style.cursor = hand ? 'grabbing' : isPicked || over >= 0 ? 'pointer' : 'grab';

    const data = new Float32Array(tiles.length * 7);
    for (const [i, tile] of tiles.entries()) {
      const to = i === chosen ? 1 : 0;
      const now = peels[i] ?? 0;
      peels[i] = still
        ? to
        : to > now
          ? Math.min(1, now + seconds / 0.95)
          : Math.max(0, now - seconds / 0.7);
      rises[i] = near(rises[i] ?? 0, i === over && !isPicked ? 1 : 0, seconds, 12);
      data.set(
        [tile.lon, tile.lat, tile.wide, tile.high, tile.picture, peels[i] ?? 0, rises[i] ?? 0],
        i * 7,
      );
    }
    const turn = turnOf(yaw.at, tip.at).flat();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    const color = rgbOf('#5f8dff');
    gl.bindVertexArray(none);
    gl.useProgram(air.program);
    gl.uniform2f(air.at('uView'), size.width, size.height);
    gl.uniform1f(air.at('uBall'), size.ball * (1 - away.at * 0.16));
    gl.uniform1f(air.at('uAway'), away.at);
    gl.uniform1f(air.at('uSeen'), seen);
    gl.uniform3f(air.at('uAir'), ...color);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.bindVertexArray(body);
    gl.useProgram(skin.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, own);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    sheets?.bind();
    gl.uniformMatrix3fv(skin.at('uTurn'), false, turn);
    gl.uniform2f(skin.at('uView'), size.width, size.height);
    gl.uniform1f(skin.at('uBall'), size.ball);
    gl.uniform1f(skin.at('uAway'), away.at);
    gl.uniform1f(skin.at('uSeen'), seen);
    gl.uniform3f(skin.at('uAir'), ...color);
    const frame = Math.min(size.width * 0.37, size.height * 0.3);
    gl.uniform2f(skin.at('uFrame'), frame, frame);
    for (const back of [1, 0]) {
      if (back === 0) gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(skin.at('uBack'), back);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.faces.length, gl.UNSIGNED_SHORT, 0, tiles.length);
    }
    return !still || seen < 0.99;
  }
  const loop = createPaintLoop(host, paint);

  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.clientWidth);
    size.height = Math.max(1, host.clientHeight);
    size.pixel = Math.min(2, window.devicePixelRatio);
    size.ball = Math.min(size.width, size.height) * 0.37;
    canvas.width = Math.round(size.width * size.pixel);
    canvas.height = Math.round(size.height * size.pixel);
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  const placeOf = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host);
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (box.top + box.height / 2 - event.clientY) / scale,
    };
  };
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return;
      capturePointer(host, event.pointerId);
      hand = { ...placeOf(event), time: event.timeStamp, far: 0 };
      if (chosen < 0) Object.assign(yaw, { speed: 0 });
      loop.wake();
    },
    { signal },
  );
  host.addEventListener(
    'pointermove',
    (event) => {
      const spot = placeOf(event);
      pointer = event.pointerType === 'mouse' ? spot : null;
      if (!hand) return;
      const [x, y] = [spot.x - hand.x, spot.y - hand.y];
      const seconds = Math.max(0.004, (event.timeStamp - hand.time) / 1000);
      hand = { ...spot, time: event.timeStamp, far: hand.far + Math.hypot(x, y) };
      if (chosen >= 0 || hand.far < 5) return;
      const [byYaw, byTip] = [x / size.ball, -y / size.ball];
      yaw.at += byYaw;
      tip.at = Math.max(-1.2, Math.min(1.2, tip.at + byTip));
      yaw.speed = yaw.speed * 0.5 + (byYaw / seconds) * 0.5;
      tip.speed = tip.speed * 0.5 + (byTip / seconds) * 0.5;
      if (still) paint(0);
    },
    { signal },
  );
  host.addEventListener(
    'pointerup',
    (event) => {
      const isPress = hand !== null && hand.far < 6;
      hand = null;
      if (!isPress) return;
      if (chosen >= 0) {
        settings.onPress(null);
        return;
      }
      over = find(placeOf(event));
      const tile = tiles[over];
      if (tile) settings.onPress(tile.picture);
    },
    { signal },
  );
  host.addEventListener('pointercancel', () => (hand = null), { signal });
  host.addEventListener('pointerleave', () => (pointer = null), { signal });
  load();
  pick(first.picked);

  return {
    change(next: PlanetSettings) {
      const old = settings;
      settings = next;
      if (next.pictures !== old.pictures) load();
      if (next.picked !== old.picked) {
        pick(next.picked);
        playSound(next.picked === null ? 'drop' : 'whoosh');
      }
      if (still) paint(0);
      loop.wake();
    },
    destroy() {
      events.abort();
      sheets?.destroy();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      host.style.cursor = '';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
