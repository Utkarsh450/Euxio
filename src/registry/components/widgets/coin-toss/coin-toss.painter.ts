import { linkProgram } from '@/registry/core/webgl';
export interface Glitter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  lasts: number;
  size: number;
}
export interface CoinView {
  x: number;
  y: number;
  /** Half of it, in pixels. */
  size: number;
  /** Its own directions in the room, one after the other: right, down, and to you. */
  turn: readonly number[];
  /** How far it is above the ground, from 0 to 1. */
  lift: number;
  seen: number;
}

const quad = `#version 300 es
uniform vec4 uBox;
uniform vec2 uRoom;
out vec2 vAt;
void main() {
  vAt = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vec2 at = uBox.xy + vAt * uBox.zw;
  gl_Position = vec4(at.x / uRoom.x * 2.0 - 1.0, 1.0 - at.y / uRoom.y * 2.0, 0.0, 1.0);
}`;

/** Every pixel sends a ray at a real, thick coin, and looks at what its gold reflects. */
const coin = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 result;
uniform mat3 uTurn;
uniform sampler2D uRelief;
uniform float uPixel, uSeen;
const float THICK = 0.085;
const float WIDE = 1.16;
vec3 room(vec3 r) {
  // A studio: a dark floor, a pale ceiling, a window on the left, and a long lamp on the right.
  float up = -r.y;
  vec3 light = mix(vec3(0.2, 0.15, 0.11), vec3(0.98, 0.96, 0.93), smoothstep(-0.6, 0.7, up));
  // A big soft lamp behind you.
  light += vec3(1.0, 0.95, 0.86) * 0.55 * smoothstep(0.35, 1.0, r.z);
  light += vec3(1.0, 0.96, 0.88) * 1.9 * smoothstep(0.34, 0.2, abs(r.x + 0.42)) * smoothstep(0.4, 0.22, abs(up - 0.42));
  light += vec3(0.95, 0.98, 1.0) * 1.15 * smoothstep(0.12, 0.03, abs(r.x * 0.8 + up * 0.5 - 0.62));
  light += vec3(1.0, 0.62, 0.3) * 0.42 * smoothstep(0.1, -0.7, up) * smoothstep(-0.3, 0.8, r.z);
  light *= 0.9 + 0.1 * sin(r.x * 9.0 + up * 7.0);
  return light;
}
float high(vec2 p) { return textureLod(uRelief, p * 0.5 + 0.5, 1.3).r; }
vec4 ray(vec2 at) {
  mat3 back = transpose(uTurn);
  vec3 o = back * vec3(at, 3.0);
  vec3 d = back * vec3(0.0, 0.0, -1.0);
  float best = 1e5;
  vec3 n = vec3(0.0);
  vec3 gold = vec3(1.0, 0.77, 0.34);
  float shade = 1.0;
  float side = d.z < 0.0 ? 1.0 : -1.0;
  float t = (side * THICK - o.z) / d.z;
  vec2 hit = o.xy + d.xy * t;
  if (abs(d.z) > 1e-4 && dot(hit, hit) < 1.0) {
    best = t;
    vec2 q = vec2(hit.x * side, hit.y);
    float e = 0.0055;
    float h = high(q);
    vec2 slope = vec2(high(q + vec2(e, 0.0)) - high(q - vec2(e, 0.0)), high(q + vec2(0.0, e)) - high(q - vec2(0.0, e))) / (2.0 * e);
    slope = clamp(slope * 0.05, -1.3, 1.3);
    n = normalize(vec3(-slope.x * side, -slope.y, side));
    // Worn bright where it stands out, darker in the hollows.
    shade = mix(0.74, 1.1, smoothstep(0.1, 0.72, h));
    gold = mix(vec3(0.96, 0.6, 0.18), gold, smoothstep(0.0, 0.55, h));
  }
  float a = dot(d.xy, d.xy), b = dot(o.xy, d.xy), c = dot(o.xy, o.xy) - 1.0;
  float root = b * b - a * c;
  if (root > 0.0 && a > 1e-5) {
    float s = (-b - sqrt(root)) / a;
    float z = o.z + d.z * s;
    if (abs(z) < THICK && s < best) {
      best = s;
      vec2 rim = o.xy + d.xy * s;
      float angle = atan(rim.y, rim.x);
      float ridge = cos(angle * 110.0) * 0.42;
      n = normalize(vec3(rim + vec2(-rim.y, rim.x) * ridge, z / THICK * 0.35));
      shade = 0.86;
    }
  }
  if (best > 1e4) return vec4(0.0);
  vec3 normal = normalize(uTurn * n);
  vec3 see = vec3(0.0, 0.0, 1.0);
  float facing = max(0.0, dot(normal, see));
  // Close by, every part of it sees another part of the room.
  vec3 mirror = normalize(reflect(-see, normal) + vec3(at * vec2(0.34, 0.42), 0.0));
  vec3 color = room(mirror) * mix(gold, vec3(1.0), pow(1.0 - facing, 5.0)) * 1.16 * shade;
  color = color / (1.0 + max(0.0, max(color.r, max(color.g, color.b)) - 0.9) * 0.55);
  return vec4(pow(color, vec3(0.9)), 1.0);
}
void main() {
  vec2 at = vAt * WIDE;
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 4; i++) sum += ray(at + (vec2(i & 1, i >> 1) - 0.5) * uPixel * 0.5);
  result = sum * 0.25 * uSeen;
}`;

const shadow = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 result;
uniform float uSeen;
void main() { result = vec4(0.0, 0.0, 0.0, exp(-dot(vAt, vAt) * 4.2) * uSeen); }`;

const bitVertex = `#version 300 es
layout(location=0) in vec4 aBit;
uniform vec2 uRoom;
uniform float uSharp;
out float vSeen;
void main() {
  gl_Position = vec4(aBit.x / uRoom.x * 2.0 - 1.0, 1.0 - aBit.y / uRoom.y * 2.0, 0.0, 1.0);
  gl_PointSize = aBit.z * uSharp;
  vSeen = aBit.w;
}`;
const bitFragment = `#version 300 es
precision mediump float;
in float vSeen;
out vec4 result;
void main() {
  vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
  float star = max(0.0, 1.0 - length(p) * 1.5) + max(0.0, 0.16 - p.x * p.y * 9.0) * max(0.0, 1.0 - max(p.x, p.y));
  result = vec4(mix(vec3(0.96, 0.62, 0.14), vec3(1.0, 0.93, 0.7), vSeen), 1.0) * min(1.0, star * 1.5) * min(1.0, vSeen * 2.0);
}`;

/** Strikes the coin: what is white stands out. */
function strike(words: string, font: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const pen = canvas.getContext('2d');
  if (!pen) return canvas;
  pen.fillStyle = '#4a4a4a';
  pen.fillRect(0, 0, 512, 512);
  pen.translate(256, 256);
  const ring = (size: number, wide: number, color: string) => {
    pen.strokeStyle = color;
    pen.lineWidth = wide;
    pen.beginPath();
    pen.arc(0, 0, size, 0, Math.PI * 2);
    pen.stroke();
  };
  ring(243, 24, '#ffffff');
  ring(226, 7, '#2a2a2a');
  pen.fillStyle = '#d4d4d4';
  for (let i = 0; i < 60; i += 1) {
    const turn = (i / 60) * Math.PI * 2;
    pen.beginPath();
    pen.arc(Math.cos(turn) * 210, Math.sin(turn) * 210, 5.4, 0, Math.PI * 2);
    pen.fill();
  }
  // Two branches, open at the top.
  for (const side of [-1, 1])
    for (let i = 0; i < 9; i += 1) {
      const turn = Math.PI / 2 - side * (0.24 + i * 0.235);
      pen.save();
      pen.translate(Math.cos(turn) * 174, Math.sin(turn) * 174);
      for (const way of [-0.55, 0.55]) {
        pen.save();
        pen.rotate(turn - side * (Math.PI / 2) + way);
        pen.fillStyle = way > 0 ? '#e6e6e6' : '#bdbdbd';
        pen.beginPath();
        pen.ellipse(15, 0, 17, 6.4, 0, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      }
      pen.restore();
    }
  pen.fillStyle = '#ffffff';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  let size = 170;
  do {
    size -= 6;
    pen.font = `800 ${size}px ${font}`;
  } while (size > 40 && pen.measureText(words).width > 262);
  pen.lineJoin = 'round';
  pen.strokeStyle = '#8a8a8a';
  pen.lineWidth = 9;
  pen.strokeText(words, 0, 8);
  pen.fillText(words, 0, 8);
  return canvas;
}

/** Draws the coin, its shadow, and gold dust. Null where it cannot. */
export function createCoinPainter(gl: WebGL2RenderingContext) {
  const gold = linkProgram(gl, quad, coin);
  const dark = linkProgram(gl, quad, shadow);
  const dust = linkProgram(gl, bitVertex, bitFragment);
  if (!gold || !dark || !dust) return null;
  const relief = gl.createTexture();
  const bits = gl.createBuffer();
  const none = gl.createVertexArray();
  const some = gl.createVertexArray();
  return {
    strike(words: string, font: string) {
      gl.bindTexture(gl.TEXTURE_2D, relief);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strike(words, font));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    },
    paint(
      one: CoinView,
      glitter: readonly Glitter[],
      room: { width: number; height: number; sharp: number },
    ) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(none);
      if (one.seen > 0) {
        gl.useProgram(dark.program);
        gl.uniform2f(dark.at('uRoom'), room.width, room.height);
        const wide = one.size * (1.25 + one.lift * 0.7);
        const away = one.size * (0.2 + one.lift * 0.95);
        gl.uniform4f(dark.at('uBox'), one.x + away * 0.5, one.y + away, wide, wide);
        gl.uniform1f(dark.at('uSeen'), one.seen * (0.5 - one.lift * 0.27));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.useProgram(gold.program);
        gl.bindTexture(gl.TEXTURE_2D, relief);
        gl.uniform2f(gold.at('uRoom'), room.width, room.height);
        gl.uniform4f(gold.at('uBox'), one.x, one.y, one.size * 1.16, one.size * 1.16);
        gl.uniformMatrix3fv(gold.at('uTurn'), false, one.turn);
        gl.uniform1f(gold.at('uPixel'), 1 / (one.size * room.sharp));
        gl.uniform1f(gold.at('uSeen'), one.seen);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (glitter.length === 0) return;
      gl.useProgram(dust.program);
      gl.bindVertexArray(some);
      gl.bindBuffer(gl.ARRAY_BUFFER, bits);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(
          glitter.flatMap(({ x, y, size, age, lasts }) => [x, y, size, 1 - age / lasts]),
        ),
        gl.DYNAMIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(dust.at('uRoom'), room.width, room.height);
      gl.uniform1f(dust.at('uSharp'), room.sharp);
      gl.drawArrays(gl.POINTS, 0, glitter.length);
    },
  };
}
