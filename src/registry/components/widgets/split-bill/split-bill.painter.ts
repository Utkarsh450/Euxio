import { linkProgram } from '@/registry/core/webgl';
import { COLUMNS, type Net, type Paper } from './split-bill.sheet';

/** A bit of paper in the air. */
export interface Fiber {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  spin: number;
  size: number;
  age: number;
  lasts: number;
}

const DEPTH = 950;
/** For each corner: place, direction, where on the picture, its distance to both ends, its stitches. */
const CORNER = 12;

const sheetVertex = `#version 300 es
layout(location=0) in vec3 aPlace;
layout(location=1) in vec3 aOut;
layout(location=2) in vec2 aSpot;
layout(location=3) in vec2 aEnds;
layout(location=4) in vec2 aCut;
uniform vec2 uRoom;
uniform vec3 uMove;
out vec3 vOut;
out vec2 vSpot;
out vec2 vEnds;
out vec2 vCut;
out float vDeep;
void main() {
  vec3 at = aPlace;
  at.xy += uMove.xy * (1.0 + max(at.z, 0.0) * uMove.z);
  float w = 1.0 - at.z / ${DEPTH.toFixed(1)};
  vec2 clip = vec2(at.x / uRoom.x * 2.0, 1.0 - at.y / uRoom.y * 2.0);
  gl_Position = vec4(clip.x, clip.y * 1.0, -at.z / 900.0, 1.0);
  gl_Position.xy = vec2(clip.x / w, 1.0 - (1.0 - clip.y) / w);
  vOut = aOut;
  vSpot = aSpot;
  vEnds = aEnds;
  vCut = aCut;
  vDeep = at.z;
}`;

const sheetFragment = `#version 300 es
precision highp float;
in vec3 vOut;
in vec2 vSpot;
in vec2 vEnds;
in vec2 vCut;
in float vDeep;
out vec4 result;
uniform sampler2D uPrint;
uniform float uInside;
uniform float uLong;
uniform float uShade;
uniform float uAlpha;
uniform float uWide;
float hash(float n) { return fract(sin(n) * 43758.5453); }
/* The edge of a tear: teeth from the holes, and fibers between them. */
float ragged(float x) {
  float tooth = abs(fract(x / 6.0) - 0.5) * 2.0;
  float fiber = hash(floor(x * 2.2)) * 1.5 + hash(floor(x * 0.7)) * 1.4;
  return tooth * 2.4 + fiber;
}
void main() {
  float down = vSpot.y * uLong;
  if (down < uInside - 2.0) discard;
  float x = vSpot.x * uWide;
  float top = vEnds.x - (1.0 - vCut.x) * ragged(x);
  float low = vEnds.y - (1.0 - vCut.y) * (5.4 - ragged(x + 3.0));
  float edge = min(top, low);
  if (edge < 0.0) discard;
  if (uShade > 0.0) { result = vec4(0.0, 0.0, 0.0, 1.0) * uShade * uAlpha; return; }
  vec3 normal = normalize(vOut);
  bool isBack = normal.z < 0.0;
  if (isBack) normal = -normal;
  vec3 paper = texture(uPrint, vSpot).rgb;
  // Through the back the ink is only a shadow.
  if (isBack) paper = mix(vec3(0.985, 0.975, 0.95), texture(uPrint, vSpot).rgb, 0.13);
  vec3 sun = normalize(vec3(-0.45, -0.62, 0.72));
  float light = dot(normal, sun);
  float soft = 0.5 + 0.5 * light;
  // Flat, it has to be as white as paper is.
  float flat_ = 0.5 + 0.5 * sun.z;
  vec3 color = paper * mix(vec3(0.62, 0.6, 0.63), vec3(1.03, 1.02, 1.0), smoothstep(0.1, flat_, soft));
  // Thermal paper shines a little where it bends to the light.
  float gloss = pow(max(0.0, dot(normal, normalize(sun + vec3(0.0, 0.0, 1.0)))), 46.0);
  color += gloss * 0.07 * smoothstep(0.0, 0.16, length(normal.xy));
  // Just out of the slot it is still in the dark of the machine.
  color *= mix(0.55, 1.0, smoothstep(0.0, 26.0, down - uInside));
  // A torn edge is bright: that is the inside of the paper.
  float torn = max((1.0 - vCut.x) * smoothstep(2.2, 0.0, top), (1.0 - vCut.y) * smoothstep(2.2, 0.0, low));
  color = mix(color, vec3(1.0), torn * 0.7);
  result = vec4(color, 1.0) * uAlpha;
}`;

const fiberVertex = `#version 300 es
layout(location=0) in vec4 aBit;
layout(location=1) in float aTurn;
uniform vec2 uRoom;
uniform float uPixel;
out float vSeen;
out float vTurn;
void main() {
  float w = 1.0 - aBit.z / ${DEPTH.toFixed(1)};
  vec2 clip = vec2(aBit.x / uRoom.x * 2.0, 1.0 - aBit.y / uRoom.y * 2.0);
  gl_Position = vec4(clip.x / w, 1.0 - (1.0 - clip.y) / w, -0.9, 1.0);
  gl_PointSize = max(2.0, 7.0 * uPixel);
  vSeen = aBit.w;
  vTurn = aTurn;
}`;
const fiberFragment = `#version 300 es
precision mediump float;
in float vSeen;
in float vTurn;
out vec4 result;
uniform vec3 uColor;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float c = cos(vTurn), s = sin(vTurn);
  p = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  float curl = p.y + p.x * p.x * 1.2;
  float a = smoothstep(0.46, 0.34, abs(p.x)) * smoothstep(0.11, 0.05, abs(curl));
  result = vec4(uColor, 1.0) * a * vSeen;
}`;

/** Draws the paper with its light and shadow, and the fibers that fly off. Null where it cannot. */
export function createPaperPainter(gl: WebGL2RenderingContext) {
  const sheet = linkProgram(gl, sheetVertex, sheetFragment);
  const bits = linkProgram(gl, fiberVertex, fiberFragment);
  if (!sheet || !bits) return null;
  const corners = gl.createBuffer();
  const faces = gl.createBuffer();
  const dust = gl.createBuffer();
  const picture = gl.createTexture();
  const data = new Map<
    Net,
    { corners: Float32Array<ArrayBuffer>; faces: Uint16Array<ArrayBuffer> }
  >();

  function shapeOf(net: Net, next: Net | undefined, above: Net | undefined, paper: Paper) {
    let own = data.get(net);
    if (!own) {
      const index: number[] = [];
      for (let row = 0; row < net.rows - 1; row += 1)
        for (let column = 0; column < COLUMNS - 1; column += 1) {
          const at = row * COLUMNS + column;
          index.push(at, at + 1, at + COLUMNS, at + 1, at + COLUMNS + 1, at + COLUMNS);
        }
      own = {
        corners: new Float32Array(net.rows * COLUMNS * CORNER),
        faces: new Uint16Array(index),
      };
      data.set(net, own);
    }
    const { now, rows } = net;
    const at = (row: number, column: number, axis: number) =>
      now[
        (Math.max(0, Math.min(rows - 1, row)) * COLUMNS +
          Math.max(0, Math.min(COLUMNS - 1, column))) *
          3 +
          axis
      ] ?? 0;
    for (let row = 0; row < rows; row += 1)
      for (let column = 0; column < COLUMNS; column += 1) {
        const ax = at(row, column + 1, 0) - at(row, column - 1, 0);
        const ay = at(row, column + 1, 1) - at(row, column - 1, 1);
        const az = at(row, column + 1, 2) - at(row, column - 1, 2);
        const bx = at(row + 1, column, 0) - at(row - 1, column, 0);
        const by = at(row + 1, column, 1) - at(row - 1, column, 1);
        const bz = at(row + 1, column, 2) - at(row - 1, column, 2);
        const [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
        const size = Math.hypot(nx, ny, nz) || 1;
        const down = (row / (rows - 1)) * net.long;
        // Where it still holds, both parts end in the very same place, and no light comes through.
        const isSewn = row === 0 && above && (net.stitches[column] ?? 0) >= 1;
        const end = ((above?.rows ?? 1) - 1) * COLUMNS + column;
        const place = (axis: number) =>
          isSewn ? (above.now[end * 3 + axis] ?? 0) : at(row, column, axis);
        own.corners.set(
          [
            place(0),
            place(1),
            place(2),
            nx / size,
            ny / size,
            nz / size,
            column / (COLUMNS - 1),
            (net.from + down) / paper.long,
            down,
            net.long - down,
            net.from === 0 ? 1 : (net.stitches[column] ?? 1),
            next ? (next.stitches[column] ?? 1) : 1,
          ],
          (row * COLUMNS + column) * CORNER,
        );
      }
    return own;
  }

  return {
    print(canvas: HTMLCanvasElement) {
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
      if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    },
    /** `seen` says how visible each part still is. */
    paint(
      paper: Paper,
      fibers: readonly Fiber[],
      view: { width: number; height: number; pixel: number; isDark: boolean },
      seen: (net: Net) => number,
    ) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(sheet.program);
      gl.uniform2f(sheet.at('uRoom'), view.width, view.height);
      gl.uniform1f(sheet.at('uInside'), paper.long - paper.out);
      gl.uniform1f(sheet.at('uLong'), paper.long);
      gl.uniform1f(sheet.at('uWide'), paper.width);
      gl.bindTexture(gl.TEXTURE_2D, picture);
      const hanging = paper.nets.filter((net) => !net.isFree);
      const shapes = paper.nets.map((net) => {
        const index = hanging.indexOf(net);
        const below = index < 0 ? undefined : hanging[index + 1];
        const above = index > 0 ? hanging[index - 1] : undefined;
        return {
          net,
          alpha: seen(net),
          shape: shapeOf(net, below, above, paper),
        };
      });
      // What lies free is in front of what still hangs.
      shapes.sort((a, b) => Number(a.net.isFree) - Number(b.net.isFree));
      const draw = ({ alpha, shape }: (typeof shapes)[number]) => {
        if (alpha <= 0) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, corners);
        gl.bufferData(gl.ARRAY_BUFFER, shape.corners, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.faces, gl.DYNAMIC_DRAW);
        let from = 0;
        for (const [place, count] of [3, 3, 2, 2, 2].entries()) {
          gl.enableVertexAttribArray(place);
          gl.vertexAttribPointer(place, count, gl.FLOAT, false, CORNER * 4, from * 4);
          from += count;
        }
        gl.uniform1f(sheet.at('uAlpha'), alpha);
        gl.drawElements(gl.TRIANGLES, shape.faces.length, gl.UNSIGNED_SHORT, 0);
      };
      for (const one of shapes) {
        // A soft shadow is many faint ones. It falls further away where the paper comes forward.
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(sheet.at('uShade'), view.isDark ? 0.024 : 0.0085);
        for (let i = 0; i < 20; i += 1) {
          const turn = i * 2.4;
          const wide = Math.sqrt(i + 0.5) * 2.2;
          gl.uniform3f(
            sheet.at('uMove'),
            5 + Math.cos(turn) * wide,
            8 + Math.sin(turn) * wide,
            0.05,
          );
          draw(one);
        }
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(sheet.at('uShade'), 0);
        gl.uniform3f(sheet.at('uMove'), 0, 0, 0);
        draw(one);
      }
      if (fibers.length === 0) return;
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(bits.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, dust);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(
          fibers.flatMap(({ x, y, z, age, lasts, spin }) => [
            x,
            y,
            z,
            Math.min(1, (1 - age / lasts) * 2),
            spin,
          ]),
        ),
        gl.DYNAMIC_DRAW,
      );
      for (const place of [2, 3, 4]) gl.disableVertexAttribArray(place);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
      gl.uniform2f(bits.at('uRoom'), view.width, view.height);
      gl.uniform1f(bits.at('uPixel'), view.pixel);
      const tone = view.isDark ? [0.97, 0.95, 0.9] : [0.72, 0.68, 0.6];
      gl.uniform3f(bits.at('uColor'), tone[0] ?? 1, tone[1] ?? 1, tone[2] ?? 1);
      gl.drawArrays(gl.POINTS, 0, fibers.length);
    },
  };
}
