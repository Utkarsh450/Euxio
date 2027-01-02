import { PAST } from './voice-edge.sound';

/** Strings of light around a card with round corners. All of them start from the same edge. */
export const edgeFragment = `#version 300 es
precision highp float;
out vec4 result;
uniform vec2 uRoom;
uniform vec2 uHalf;
uniform float uRound, uTime, uPixel, uDark;
uniform float uPast[${PAST}];
uniform vec3 uColors[5];
/* How much of each: listening, thinking, speaking, done. */
uniform vec4 uMood;
uniform float uDone;
const float PI = 3.14159265;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(vec2(i, 3.0)), hash(vec2(i + 1.0, 3.0)), f * f * (3.0 - 2.0 * f)) * 2.0 - 1.0; }

/* The colors follow each other in a ring. */
vec3 tint(float at) {
  float x = fract(at) * 5.0;
  int i = int(x);
  return mix(uColors[i], uColors[(i + 1) % 5], smoothstep(0.0, 1.0, fract(x)));
}
/* The sound that is at this distance from where it began. */
float heard(float far) {
  float x = clamp(far, 0.0, 1.0) * float(${PAST - 2});
  int i = int(x);
  return mix(uPast[i], uPast[i + 1], fract(x)) * (1.0 - far * 0.55);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRoom.y * uPixel - gl_FragCoord.y) / uPixel - uRoom * 0.5;
  vec2 core = uHalf - uRound;
  vec2 q = abs(p) - core;
  float off = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound;

  // How far along the edge this is, from the middle of the lower side, both ways around.
  float bend = uRound * PI * 0.5;
  float whole = 2.0 * core.x + 2.0 * core.y + 2.0 * bend;
  float x = abs(p.x), along;
  bool isSide = q.x > 0.0 ? true : (q.y > 0.0 ? false : q.x > q.y);
  if (q.x > 0.0 && q.y > 0.0) {
    float turn = atan(q.y, q.x);
    along = p.y > 0.0 ? core.x + uRound * (PI * 0.5 - turn) : core.x + bend + 2.0 * core.y + uRound * turn;
  } else if (isSide) along = core.x + bend + (core.y - p.y);
  else along = p.y > 0.0 ? x : whole - x;
  float part = along / whole;
  float ring = sign(p.x) * part * 0.5;

  float up = heard(part), down = heard(1.0 - part);
  float voice = up * uMood.x + down * uMood.z;
  float t = uTime;

  // Thinking: two comets chase each other around, and twist the strings behind them.
  float run = fract(ring - t * 0.34);
  float other = fract(ring - t * 0.34 + 0.5);
  float comet = (pow(run, 6.0) * smoothstep(1.0, 0.86, run) + pow(other, 6.0) * smoothstep(1.0, 0.86, other)) * 1.9 * uMood.y;
  float swell = voice * 54.0 + comet * 11.0 + 1.1 + uDone * 5.0;

  vec3 light = vec3(0.0);
  float glow = 0.0;
  float high = 0.0;
  for (int i = 0; i < 7; i++) {
    float n = float(i);
    float wave = sin(along * (0.021 + n * 0.0047) - t * (2.1 + n * 0.55) * (uMood.z > 0.5 ? -1.0 : 1.0) + n * 1.9)
      * 0.62 + noise(along * 0.034 + n * 17.0 + t * (1.5 + n * 0.2)) * 0.5;
    float away = swell * (wave * 0.62 + 0.34) * (0.45 + n * 0.11);
    // Inward there is less room than outward.
    away = away < 0.0 ? away * 0.42 : away;
    high = max(high, away);
    float near_ = abs(off - away);
    float thin = 0.75 + comet * 0.9 + voice * 0.5;
    float line = smoothstep(thin + 0.9, thin - 0.5, near_);
    float halo = exp(-near_ / (4.5 + voice * 11.0 + comet * 8.0));
    vec3 color = tint(ring + n * 0.055 + t * 0.045);
    float much = (line * 0.95 + halo * 0.26) * (0.42 + voice * 0.85 + comet * 1.15 + uDone * 0.9);
    light += mix(color, vec3(1.0), line * (0.2 + 0.5 * comet) * uDark) * much;
    glow += much;
  }
  // Between the edge and the highest string the air shines.
  float veil = smoothstep(high + 2.0, -1.0, off) * smoothstep(-9.0, 1.0, off) * (voice * 0.55 + comet * 0.3);
  light += tint(ring + t * 0.045 + off * 0.004) * veil;
  glow += veil;
  // And around all of it lies a wide, soft light.
  float wide = exp(-abs(off) / (off > 0.0 ? 30.0 : 17.0)) * (0.06 + voice * 0.52 + comet * 0.42 + uDone * 0.5);
  light += tint(ring + t * 0.045 + 0.1) * wide;
  glow += wide;

  // Loud sounds throw sparks.
  vec2 cell = vec2(floor(along / 9.0) * sign(p.x), 0.0);
  float chance = hash(cell + floor(t * 1.3 + hash(cell) * 9.0) * 0.37);
  float life = fract(t * 1.3 + hash(cell) * 9.0);
  float flies = (8.0 + 62.0 * hash(cell + chance)) * life * (0.4 + voice);
  vec2 from = vec2(fract(along / 9.0) * 9.0 - 4.5 + sin(life * 5.0 + chance * 9.0) * 2.6, off - flies);
  float spark = smoothstep(1.7, 0.3, length(from)) * (1.0 - life) * step(0.55, chance) * smoothstep(0.12, 0.45, voice + comet * 0.6);
  light += mix(tint(ring + 0.2), vec3(1.0), 0.45 * uDark) * spark * 1.5;
  glow += spark * 1.5;

  // Done: one ring runs outward.
  float burst = exp(-abs(off - (1.0 - uDone) * 74.0) / 5.0) * uDone * uDone * uMood.w;
  light += tint(ring + t * 0.045) * burst;
  glow += burst;

  float seen = clamp(1.0 - exp(-glow * 1.25), 0.0, 1.0);
  vec3 color = light / max(glow, 1e-4);
  // Nothing ends in a hard line at the border of the picture.
  vec2 rim = uRoom * 0.5 - abs(p);
  seen *= smoothstep(0.0, 22.0, min(rim.x, rim.y));
  color = mix(color, color * (1.0 + glow * 0.16), uDark);
  result = vec4(min(color, vec3(1.0)) * seen, seen);
}`;
