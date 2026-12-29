import { shaderNoise } from '@/registry/core/shader';
import { glassPatterns } from './glass-keys.patterns';

/** Every key is a rounded block of glass. A ray enters it, bends, and sees what lines its far side. */
export const glassKeysShader = /* glsl */ `
${shaderNoise}
uniform float uCount;
uniform float uX[8];
uniform float uY[8];
uniform float uWide[8];
uniform float uHigh[8];
uniform float uBar;
uniform float uBend;
uniform float uTilt;
${glassPatterns}
const float ROUND = 0.46;
vec3 gHalf;

float block(vec3 at) {
  vec3 q = abs(at) - gHalf + ROUND;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - ROUND;
}
vec3 facing(vec3 at) {
  vec2 e = vec2(0.002, -0.002);
  return normalize(e.xyy * block(at + e.xyy) + e.yyx * block(at + e.yyx) +
    e.yxy * block(at + e.yxy) + e.xxx * block(at + e.xxx));
}
mat3 lean(float up, float side) {
  float a = cos(up), b = sin(up), c = cos(side), d = sin(side);
  return mat3(c, b * d, -a * d, 0.0, a, b, d, -b * c, a * c);
}
float pane(vec2 at, vec2 middle, vec2 size, float soft) {
  vec2 q = abs(at - middle) - size;
  return 1.0 - smoothstep(-soft, soft, max(q.x, q.y));
}
/* The room around the glass: a tall window, a lamp above, and a thin light from below. */
float room(vec3 to) {
  vec2 at = to.xy / (1.02 + to.z);
  return 1.1 * pane(at, vec2(-0.4, 0.3), vec2(0.075, 0.2), 0.035) +
    0.5 * pane(at, vec2(0.12, 0.34), vec2(0.36, 0.14), 0.05) * smoothstep(0.1, 0.5, at.y) +
    0.75 * pane(at, vec2(0.05, -0.36), vec2(0.26, 0.02), 0.02) +
    0.5 * pane(at, vec2(0.46, 0.02), vec2(0.014, 0.2), 0.014);
}
float flat2(vec2 at, vec2 size, float corner) {
  vec2 q = abs(at) - size + corner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

void main() {
  vec2 place = here(gl_FragCoord.xy);
  int count = int(uCount);
  int mine = -1;
  float least = 1e3;
  vec3 light = vec3(0.0);
  float cover = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= count) break;
    vec2 off = place - vec2(uX[i], uY[i]);
    vec2 size = vec2(uWide[i], uHigh[i]);
    float away = flat2(off, size, size.y * 0.5) / size.y;
    if (away < least) { least = away; mine = i; }
    /* Its colors spill on the ground, and it keeps a little light away from there. */
    float below = max(flat2(off + vec2(0.0, size.y * 0.42), size * vec2(0.86, 0.8), size.y * 0.5) / size.y, 0.0);
    float spill = 0.42 * exp(-below * 3.4);
    light += spill * mix(hue(i), hue(i + 1), smoothstep(-1.0, 1.0, off.x / size.x)) * (1.0 - cover);
    cover += spill * (1.0 - cover);
  }
  if (mine < 0 || least > 0.35) {
    result = vec4(light, cover);
    return;
  }

  vec2 middle = vec2(uX[mine], uY[mine]);
  float high = uHigh[mine];
  float wide = uWide[mine] / high;
  vec2 hand = (uPointer - middle) / high;
  float over = uPresence * (1.0 - smoothstep(-0.1, 0.5, flat2(hand, vec2(wide, 1.0), 0.5)));
  float near = uPresence * exp(-0.12 * dot(hand, hand) / wide);

  /* Down at once, then it swings back like something on a spring. */
  float down = uPress * over;
  float since = 9.0;
  for (int i = 0; i < 12; i++) {
    vec2 tap = (uTaps[i].xy - middle) / high;
    if (uTaps[i].z > 2.9 || abs(tap.x) > wide || abs(tap.y) > 1.0) continue;
    float age = uTaps[i].z;
    down += uTaps[i].w * smoothstep(0.0, 0.07, age) * exp(-age * 5.5) * cos(max(age - 0.07, 0.0) * 19.0) * (1.0 - 0.6 * uPress);
    since = min(since, age);
  }
  down = clamp(down, -0.5, 1.2);
  over *= 1.0 - clamp(down, 0.0, 1.0);

  vec2 at = (place - middle) / high;
  at.y += 0.11 * down - 0.05 * over;
  gHalf = vec3(wide * 0.955 + 0.03 * down, 0.86 - 0.07 * down + 0.02 * over, 0.56);
  vec2 turn = clamp(hand / vec2(wide + 1.5, 2.5), -1.0, 1.0) * near * uTilt;
  mat3 toKey = lean(0.29 - turn.y * 0.2, turn.x * 0.3 / max(1.0, wide * 0.55));
  vec3 from = vec3(at, 3.0) * toKey;
  vec3 ray = vec3(0.0, 0.0, -1.0) * toKey;

  float gone = 0.0;
  float closest = 1.0;
  float gap = 1.0;
  for (int i = 0; i < 40; i++) {
    gap = block(from + ray * gone);
    closest = min(closest, gap);
    if (gap < 0.0015 || gone > 5.0) break;
    gone += gap;
  }
  float pixel = 1.4 / (uSize.y * high);
  float edge = 1.0 - smoothstep(0.0, pixel, closest);
  if (edge <= 0.0) {
    result = vec4(light, cover);
    return;
  }
  vec3 hit = from + ray * gone;
  vec3 face = facing(hit);
  float front = max(dot(face, -ray), 0.0);

  /* Through the glass to its far side. */
  vec3 inner = refract(ray, face, 1.0 / (1.0 + 0.5 * uBend));
  float deep = 0.0;
  vec3 start = hit - face * 0.02;
  for (int i = 0; i < 18; i++) {
    float left = -block(start + inner * deep);
    if (left < 0.004) break;
    deep += left;
  }
  vec3 end = start + inner * deep;
  vec3 back = facing(end);
  vec2 seen = end.xy - back.xy * 0.42 * uBend;
  vec2 split = (inner.xy - ray.xy + back.xy * 0.5) * 0.055 * uBend;
  bool isBar = uBar > 0.5 && mine == count - 1;
  int kind = isBar ? 5 : mine % 5;
  vec3 body = vec3(
    pattern(kind, mine, seen + split).r,
    pattern(kind, mine, seen).g,
    pattern(kind, mine, seen - split).b
  );
  /* A soft shade where the letter stands, so white can be read on any pattern. */
  if (!isBar) {
    vec2 letter = (hit.xy - vec2(0.0, 0.3)) / vec2(0.62, 0.5);
    body *= 1.0 - 0.5 * exp(-dot(letter, letter));
  }
  /* A press lights it up from within. */
  float flash = exp(-since * 3.2);
  float front2 = length(at - hand * uPresence) - since * 3.0;
  body += body * flash * 0.7 + 0.5 * flash * exp(-front2 * front2 * 9.0);
  /* The rim is dark where the ray runs far through the glass, and the foot collects light. */
  body *= mix(0.55, 1.0, smoothstep(0.02, 0.62, front));
  body *= 0.9 + 0.38 * smoothstep(0.2, -0.95, hit.y);

  vec3 bounce = toKey * reflect(ray, face);
  float shine = room(bounce);
  float glance = pow(1.0 - front, 4.0);
  body = mix(body, vec3(1.0), clamp(shine * (0.5 + 0.5 * glance), 0.0, 0.92)) + glance * 0.2;
  /* The lid of the block catches the lamp. */
  body += 0.1 * smoothstep(0.55, 0.95, (toKey * face).y);

  body = clamp(body, 0.0, 1.0);
  light = mix(light, body, edge);
  cover = mix(cover, 1.0, edge);
  result = vec4(light, cover);
}
`;
