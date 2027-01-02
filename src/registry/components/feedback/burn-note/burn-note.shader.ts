/** Fire on paper, from the clean part on the left to the last flakes on the right. */
export const fireFragment = `#version 300 es
precision highp float;
out vec4 result;
uniform vec2 uRoom, uBox, uSpace;
uniform vec4 uPaper;
uniform float uTime, uBurnt, uFire, uSteam, uPixel, uRound, uDark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.15 + noise(p * 8.3 + 1.9) * 0.08; }
vec4 over(vec4 top, vec4 below) { return top + below * (1.0 - top.a); }
/* Where the fire is at this height, and where the last of the paper breaks off. */
float frontAt(float y) { return (fbm(vec2(y * 0.045, uBurnt * 9.0)) - 0.5) * 46.0 + (noise(vec2(y * 0.21, uBurnt * 26.0)) - 0.5) * 9.0; }
float endAt(float y) { return 44.0 + (fbm(vec2(y * 0.06 + 30.0, uBurnt * 15.0)) - 0.5) * 52.0 + (noise(vec2(y * 0.3 + 9.0, uBurnt * 40.0)) - 0.5) * 15.0; }

vec3 heat(float h) {
  vec3 c = mix(vec3(0.42, 0.02, 0.0), vec3(1.0, 0.26, 0.02), smoothstep(0.0, 0.34, h));
  c = mix(c, vec3(1.0, 0.66, 0.14), smoothstep(0.3, 0.64, h));
  return mix(c, vec3(1.0, 0.97, 0.8), smoothstep(0.62, 1.0, h));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRoom.y * uPixel - gl_FragCoord.y) / uPixel - uSpace;
  float line = uBox.x * (1.0 - uBurnt) + 26.0 * (1.0 - uBurnt) - 70.0 * uBurnt;
  vec4 color = vec4(0.0);

  // The smoke leans away from the fire, and is torn by the air.
  vec2 s = p - vec2(line + 10.0, -14.0);
  float up = -s.y;
  if (up > -12.0) {
    float lean = up * 0.72 + up * up * 0.0035;
    float wide = 11.0 + up * 0.4;
    float curl = (fbm(vec2(up * 0.022 - uTime * 0.85, 3.0)) - 0.5) * (14.0 + up * 0.5);
    float plume = exp(-pow((s.x - lean - curl) / wide, 2.0));
    float torn = smoothstep(0.27, 0.72, fbm(vec2(s.x - lean, s.y) * 0.034 + vec2(-uTime * 0.16, uTime * 0.95)));
    float fades = smoothstep(-8.0, 26.0, up) * smoothstep(118.0, 30.0, up);
    float much = plume * torn * fades;
    vec3 gray = mix(vec3(0.3, 0.28, 0.27), vec3(0.62, 0.6, 0.6), uDark * 0.55);
    color = vec4(gray, 1.0) * much * 0.66 * uFire;
    color = over(vec4(vec3(mix(0.74, 0.96, uDark)), 1.0) * min(1.0, much * 1.5) * 0.8 * uSteam, color);
  }

  // The light of it on everything around.
  vec2 g = (p - vec2(line + 4.0, uBox.y * 0.45)) / vec2(64.0, 62.0);
  float flick = 0.86 + 0.14 * sin(uTime * 23.0) * sin(uTime * 13.7) + 0.1 * (noise(vec2(uTime * 11.0, 1.0)) - 0.5);
  float halo = exp(-dot(g, g) * 1.5) * 0.4 * uFire * flick;
  color = over(vec4(1.0, 0.42, 0.1, 1.0) * halo, color);

  // The note itself, as far as the fire has changed it.
  vec2 q = abs(p - uBox * 0.5) - uBox * 0.5 + uRound;
  float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound;
  float inBox = smoothstep(0.7, -0.7, box);
  float from = p.x - line - frontAt(p.y);
  float end = endAt(p.y);
  if (inBox > 0.0) {
    // Before the fire the paper turns brown.
    float brown = smoothstep(-46.0, -3.0, from) * step(from, 0.0);
    color = over(vec4(mix(vec3(0.34, 0.14, 0.03), vec3(0.06, 0.025, 0.01), smoothstep(-15.0, 0.0, from)), 1.0) * brown * brown * 0.94 * inBox, color);
    float glowing = exp(from * 0.075) * step(from, 0.0) * uFire;
    color.rgb += vec3(1.0, 0.36, 0.06) * glowing * 0.5 * inBox;
    if (from > 0.0) {
      float whole = smoothstep(0.8, -0.8, from - end);
      // Ash: black, cracked, and still alight in the cracks.
      float crack = abs(fbm(p * 0.085 + vec2(uBurnt * 2.0, 0.0)) - 0.5);
      float fine = abs(fbm(p * 0.19 + 11.0) - 0.5);
      float cools = exp(-from * 0.04);
      float veins = smoothstep(0.034, 0.0, crack) * 0.95 + smoothstep(0.022, 0.0, fine) * 0.5;
      float breath = 0.6 + 0.4 * sin(uTime * 3.1 + fbm(p * 0.05) * 18.0);
      vec3 ash = vec3(0.052, 0.046, 0.045) + (noise(p * 0.7) - 0.5) * 0.035 + 0.055 * smoothstep(0.5, 0.8, fbm(p * 0.11 + 4.0));
      float hot = clamp(veins * cools * breath + exp(-from * 0.2) * 0.85, 0.0, 1.0) * (0.25 + 0.75 * uFire);
      hot = max(hot, smoothstep(2.6, 0.0, end - from) * 0.55 * breath * uFire);
      ash = mix(ash, heat(hot * 0.92), smoothstep(0.05, 0.45, hot));
      // Holes, just before it falls apart.
      float hole = smoothstep(0.66, 0.7, fbm(p * 0.13 + uBurnt * 3.0) + smoothstep(end - 22.0, end, from) * 0.24);
      color = over(vec4(ash, 1.0) * whole * (1.0 - hole) * inBox, color);
    }
  }

  // Flakes that break off, tumble, and go out.
  for (int i = 0; i < 30; i++) {
    float n = float(i);
    float rate = 0.42 + hash(vec2(n, 1.0)) * 0.5;
    float clock = uTime * rate + hash(vec2(n, 2.0)) * 9.0;
    float life = fract(clock), born = floor(clock);
    float h1 = hash(vec2(n, born)), h2 = hash(vec2(born, n + 3.0));
    vec2 at = vec2(line + endAt(h1 * uBox.y) - 4.0, h1 * uBox.y);
    at += vec2(life * (16.0 + h2 * 52.0) + sin(life * 9.0 + n) * 4.0, life * life * 74.0 - life * 30.0 * h2);
    float turn = life * (4.0 + h2 * 9.0) + n;
    vec2 d = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (p - at);
    d.y /= 0.35 + 0.65 * abs(cos(turn * 1.7));
    float size = (1.0 + h2 * 2.6) * (1.0 - life * 0.45);
    float bit = smoothstep(0.6, -0.5, max(abs(d.x), abs(d.y)) - size) * (1.0 - life * life);
    vec3 tone = mix(vec3(0.07, 0.06, 0.06), heat(0.62), smoothstep(0.42, 0.0, life) * step(0.35, h2));
    color = over(vec4(tone, 1.0) * bit * max(uFire, 0.35 * uSteam) * step(line, uBox.x + 20.0), color);
  }

  // The flames: tongues that climb from the front, lick over the edge, and tear off.
  float foot = uBox.y + 2.0;
  // A waiting fire is a small one.
  float high = (foot - p.y) / ((uBox.y + 66.0) * mix(0.42, 1.0, uFire));
  if (high > -0.04 && high < 1.25) {
    vec2 f = vec2(p.x - line - frontAt(min(p.y, uBox.y)) * smoothstep(0.75, 0.3, high) - 1.0, p.y);
    float sway = (fbm(vec2(p.y * 0.019 + uTime * 1.5, 5.0)) - 0.5) * 42.0 * high + high * high * 9.0;
    f.x -= sway;
    float wide = mix(17.0, 6.4, smoothstep(0.0, 0.95, high)) * (0.8 + 0.4 * flick);
    float lick = fbm(vec2(f.x * 0.06, p.y * 0.033 + uTime * 2.7)) * 0.62 + fbm(vec2(f.x * 0.14 + 9.0, p.y * 0.07 + uTime * 4.3)) * 0.38;
    float body = 1.0 - abs(f.x) / wide * 0.62 - high * 0.66;
    float flame = body + (lick - 0.5) * (0.95 + high * 1.25);
    float lives = smoothstep(0.0, 0.4, uFire);
    float hot = smoothstep(0.16, 0.92, flame) * lives;
    float alpha = smoothstep(0.14, 0.34, flame) * lives * smoothstep(-0.03, 0.03, high);
    // In front of the clean paper it is thinner, so the words stay readable.
    alpha *= mix(0.9, 1.0, step(0.0, f.x));
    color = over(vec4(heat(hot * (1.06 - high * 0.34)), 1.0) * alpha, color);
  }
  // Nothing ends at a hard edge.
  vec2 rim = min(p + uSpace, uRoom - uSpace - p);
  result = color * smoothstep(0.0, 26.0, rim.x) * smoothstep(0.0, 18.0, rim.y);
}`;
