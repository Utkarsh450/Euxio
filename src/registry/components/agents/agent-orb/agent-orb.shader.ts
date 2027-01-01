/** The seat of every grain follows from its number alone, so nothing has to be sent for each frame. */
export const orbVertex = `#version 300 es
precision highp float;
uniform float uCount, uTime, uTurn, uLevel, uListen, uThink, uSpeak, uDone, uGrain, uFit;
uniform vec2 uLean;
out float vDepth;
out float vGlow;

const float TAU = 6.2831853;
const float GOLDEN = 2.3999632;

/* Whole numbers, stirred well. With a sine in it, neighbors would stand in clumps. */
float luck(uint salt) {
  uint n = uint(gl_VertexID) * 747796405u + salt * 2891336453u + 1u;
  n = ((n >> ((n >> 28u) + 4u)) ^ n) * 277803737u;
  return float((n >> 22u) ^ n) / 4294967295.0;
}
mat2 spin(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

/* Smooth hills that wander over the ball. */
float hills(vec3 p, float t) {
  return sin(p.x * 2.6 + t) * cos(p.y * 3.1 - t * 0.8) + sin(p.z * 2.9 + t * 1.3) * 0.6
    + sin((p.x + p.y) * 5.2 - t * 1.7) * 0.28;
}

/* Along a tick: a short stroke down, and a long one up. */
vec2 tick(float at) {
  vec2 a = vec2(-0.36, 0.02), b = vec2(-0.1, -0.24), c = vec2(0.38, 0.27);
  return at < 0.34 ? mix(a, b, at / 0.34) : mix(b, c, (at - 0.34) / 0.66);
}

void main() {
  float n = float(gl_VertexID);
  float chance = luck(1u), other = luck(2u);
  float y = 1.0 - 2.0 * (n + 0.5) / uCount;
  float around = sqrt(max(0.0, 1.0 - y * y));
  float angle = n * GOLDEN;
  vec3 ball = vec3(cos(angle) * around, y, sin(angle) * around);

  float hill = hills(ball, uTime * 0.9);
  float size = 0.74 + 0.02 * sin(uTime * 1.3) + 0.035 * hill;
  // Listening: it opens, and the voice pushes single grains far out.
  size += uListen * (uLevel * (0.08 + 0.24 * pow(chance, 6.0) + 0.09 * hill) - 0.02);
  // Speaking: rings of sound run over it from the top.
  float wave = sin(acos(clamp(ball.y, -1.0, 1.0)) * 15.0 - uTime * 11.0);
  size += uSpeak * (0.02 + uLevel * (0.055 * wave + 0.055 * hill + 0.05));
  vec3 place = ball * size;

  // Thinking: every grain runs on one of four rings, each with a tilt of its own.
  float ring = floor(chance * 4.0);
  float way = mod(ring, 2.0) * 2.0 - 1.0;
  float run = other * TAU + uTime * way * (0.9 + ring * 0.22);
  float thin = (luck(3u) - 0.5) * 0.09;
  float wide = 0.5 + ring * 0.11 + thin;
  vec3 path = vec3(cos(run) * wide, (luck(4u) - 0.5) * 0.05, sin(run) * wide);
  path.yz = spin(0.5 + ring * 0.82) * path.yz;
  path.xy = spin(ring * 1.05) * path.xy;
  // Each leaves at its own moment, so the ball unwinds instead of fading over.
  float gone = smoothstep(other * 0.45, 0.55 + other * 0.45, uThink);
  place = mix(place, path, gone);

  place.xz = spin(uTurn) * place.xz;
  place.yz = spin(uLean.y) * place.yz;
  place.xz = spin(uLean.x) * place.xz;

  // Done: a circle with a tick in it, facing you.
  float off = (other - 0.5) * 0.07;
  vec2 mark = chance < 0.4
    ? tick(luck(5u)) * 1.15 + vec2(off, (luck(6u) - 0.5) * 0.07)
    : vec2(cos(other * TAU), sin(other * TAU)) * (0.72 + (luck(7u) - 0.5) * 0.06);
  float formed = smoothstep(chance * 0.4, 0.6 + chance * 0.4, uDone);
  place = mix(place, vec3(mark, 0.35), formed);

  float eye = 2.6 / (2.6 - place.z);
  gl_Position = vec4(place.xy * eye * uFit, 0.0, 1.0);
  vDepth = mix(smoothstep(-0.85, 0.85, place.z), 1.0, formed);
  vGlow = uLevel * (uListen + uSpeak) * pow(chance, 3.0) + formed * 0.35;
  gl_PointSize = uGrain * eye * (0.62 + 0.75 * other) * mix(0.72, 1.25, vDepth);
}
`;

export const orbFragment = `#version 300 es
precision mediump float;
uniform vec3 uNear, uFar;
uniform float uDark;
in float vDepth;
in float vGlow;
out vec4 color;

void main() {
  float far = length(gl_PointCoord - 0.5) * 2.0;
  float shape = smoothstep(1.0, 0.35, far);
  vec3 tint = mix(uFar, uNear, vDepth);
  tint = mix(tint, uDark > 0.5 ? vec3(1.0) : tint * 0.72, clamp(vGlow, 0.0, 0.6));
  float seen = shape * mix(0.16, 0.95, vDepth * vDepth);
  color = vec4(tint * seen, seen);
}
`;
