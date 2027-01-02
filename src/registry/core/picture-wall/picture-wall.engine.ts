import { createPaintLoop } from '@/registry/core/canvas';
import { scaleOf } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { near } from '@/registry/core/stage-loop';
import { createPictures, linkProgram, type Pictures } from '@/registry/core/webgl';
import { cellsOf, rollCell, startWave, type Cell } from './picture-wall.cells';
import { cubeFragment, cubeVertex } from './picture-wall.shader';
import type { WallPicture, WallShape } from './picture-wall.types';

export interface WallSettings {
  pictures: readonly WallPicture[];
  columns: number;
  index: number;
  shape: WallShape;
}
const nothing = { change: () => undefined, aim: () => undefined, destroy: () => undefined };
const SHEET = { width: 1152, height: 720 };
/** Numbers for each cube: where, both pictures, and how it rolls. */
const OWN = 7;

/** Six sides, two triangles each: place, direction, and where on its side. */
function cubeOf(): Float32Array<ArrayBuffer> {
  const corners: number[] = [];
  for (const axis of [0, 1, 2])
    for (const side of [-1, 1])
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ] as const) {
        const at = [0, 0, 0];
        const out = [0, 0, 0];
        at[axis] = side;
        out[axis] = side;
        at[(axis + 1) % 3] = u;
        at[(axis + 2) % 3] = v;
        corners.push(...at, ...out, u, v);
      }
  return new Float32Array(corners);
}

/** A wall of cubes, or of thin tiles, with a picture on it. */
export function createPictureWall(host: HTMLElement, first: WallSettings, still: boolean) {
  let settings = first;
  const canvas = document.createElement('canvas');
  canvas.ariaHidden = 'true';
  canvas.className = 'pointer-events-none absolute';
  const gl = canvas.getContext('webgl2', { antialias: true });
  const program = gl && linkProgram(gl, cubeVertex, cubeFragment);
  if (!gl || !program) return nothing;
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  const body = gl.createVertexArray();
  gl.bindVertexArray(body);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cubeOf(), gl.STATIC_DRAW);
  for (const [place, count, from] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
  ] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, 32, from);
  }
  const own = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, own);
  for (const [place, count, from] of [
    [3, 4, 0],
    [4, 3, 16],
  ] as const) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, OWN * 4, from);
    gl.vertexAttribDivisor(place, 1);
  }
  gl.bindVertexArray(null);

  const size = { width: 1, height: 1, x: 0, y: 0, pixel: 1, side: 10, rows: 1 };
  let cells: Cell[] = [];
  let sheets: Pictures | null = null;
  const loaded = new Set<number>();
  let seen = 0;
  /** Where the next wave begins, in cells. */
  let from = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0, much: 0, isHere: false };
  let lastSound = 0;
  let time = 0;

  function load() {
    sheets?.destroy();
    loaded.clear();
    if (!gl) return;
    sheets = createPictures(
      gl,
      settings.pictures.map(({ src }) => src),
      SHEET,
      (index) => {
        loaded.add(index);
        loop.wake();
      },
    );
  }
  function build() {
    const { columns, index } = settings;
    size.side = size.width / columns;
    size.rows = Math.max(1, Math.round(size.height / size.side));
    cells = cellsOf(columns, size.rows, index);
    from = { x: columns, y: size.rows / 2 };
  }

  function paint(seconds: number): boolean {
    if (!gl || !program || gl.isContextLost()) return false;
    time += seconds;
    pointer.much = near(pointer.much, pointer.isHere && !still ? 1 : 0, seconds, 6);
    if (loaded.has(settings.index)) seen = still ? 1 : near(seen, 1, seconds, 5);
    let moves = pointer.isHere || pointer.much > 0.003 || (loaded.size > 0 && seen < 0.995);
    const data = new Float32Array(cells.length * OWN);
    for (const [i, cell] of cells.entries()) {
      const was = cell.isRolling;
      if (rollCell(cell, seconds)) moves = true;
      if (!was && cell.isRolling && time - lastSound > 0.055) {
        lastSound = time;
        playSound('tick', (cell.column + cell.row) % 5);
      }
      data.set([cell.column, cell.row, cell.picture, cell.next, cell.way, cell.part, 0], i * OWN);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program.program);
    gl.bindVertexArray(body);
    gl.bindBuffer(gl.ARRAY_BUFFER, own);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    sheets?.bind();
    const { at } = program;
    gl.uniform2f(at('uGrid'), settings.columns, size.rows);
    gl.uniform2f(at('uView'), size.width + size.x * 2, size.height + size.y * 2);
    gl.uniform1f(at('uSide'), size.side);
    gl.uniform1f(at('uPixel'), size.pixel);
    gl.uniform1f(at('uThin'), settings.shape === 'tile' ? 0.07 : 1);
    // The whole picture fades in, or the insides of the cubes would show.
    canvas.style.opacity = seen > 0.995 ? '' : String(seen);
    gl.uniform3f(at('uPointer'), pointer.x, pointer.y, pointer.much);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, cells.length);
    return moves;
  }
  const loop = createPaintLoop(host, paint);

  const sizes = new ResizeObserver(() => {
    size.width = Math.max(1, host.clientWidth);
    size.height = Math.max(1, host.clientHeight);
    size.pixel = Math.min(2, window.devicePixelRatio);
    const { left, right } = host.getBoundingClientRect();
    size.x = Math.max(0, Math.min(44, left, document.documentElement.clientWidth - right));
    size.y = 44;
    Object.assign(canvas.style, {
      left: `${-size.x}px`,
      top: `${-size.y}px`,
      width: `${size.width + size.x * 2}px`,
      height: `${size.height + size.y * 2}px`,
    });
    canvas.width = Math.round((size.width + size.x * 2) * size.pixel);
    canvas.height = Math.round((size.height + size.y * 2) * size.pixel);
    build();
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  /** In cells, from the upper left corner. */
  const placeOf = (event: PointerEvent | MouseEvent) => {
    const box = host.getBoundingClientRect();
    const scale = scaleOf(host) * size.side;
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  };
  host.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const spot = placeOf(event);
      pointer.x = spot.x - settings.columns / 2;
      pointer.y = spot.y - size.rows / 2;
      pointer.isHere = true;
      loop.wake();
    },
    { signal },
  );
  host.addEventListener('pointerleave', () => (pointer.isHere = false), { signal });
  load();

  return {
    /** Says where the next wave begins: at a press, or at one side. */
    aim(where: MouseEvent | 'left' | 'right') {
      const y = size.rows / 2;
      if (where === 'left') from = { x: 0, y };
      else if (where === 'right') from = { x: settings.columns, y };
      else from = placeOf(where);
    },
    change(next: WallSettings) {
      const old = settings;
      settings = next;
      if (next.pictures !== old.pictures) load();
      if (next.columns !== old.columns || next.pictures !== old.pictures) build();
      else if (next.index !== old.index) {
        if (still)
          for (const cell of cells) Object.assign(cell, { picture: next.index, next: next.index });
        else startWave(cells, next.index, from.x, from.y);
      }
      loop.wake();
    },
    destroy() {
      events.abort();
      sheets?.destroy();
      sizes.disconnect();
      loop.destroy();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
