import { shaderNoise } from '@/registry/core/shader';

export const horizonGlowShader = /* glsl */ `
${shaderNoise}
uniform float uHeight;
uniform float uGlow;
uniform float uBend;
void main() {
  vec2 place = here(gl_FragCoord.xy);
  /* A circle so large that only its top fits. Its edge ends near both corners, and on a narrow
     screen it runs out at the sides, or it would look like a ball. */
  float wide = max(0.46 * uSize.x / uSize.y, 0.62);
  float sag = max(uHeight, 0.05);
  float radius = (wide * wide + sag * sag) / (2.0 * sag);
  vec2 middle = vec2(0.0, uHeight - 0.5 - radius);
  vec2 ray = place - middle;
  /* How far above the edge, and how far along it from the top. */
  float off = length(ray) - radius;
  float along = atan(ray.x, ray.y) * radius;

  vec2 hand = uPointer - middle;
  float handOff = length(hand) - radius;
  float handAlong = atan(hand.x, hand.y) * radius;
  float beside = along - handAlong;
  float near = uPresence * exp(-beside * beside * 14.0);

  /* The edge leans toward a pointer that is close, and lets go of one that is far. */
  float pull = handOff * exp(-handOff * handOff * 45.0) * exp(-beside * beside * 40.0);
  float wave = 0.0;
  float flash = 0.0;
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    vec2 tap = uTaps[i].xy - middle;
    float gap = abs(along - atan(tap.x, tap.y) * radius);
    float front = (gap - uTaps[i].z * 0.75) / 0.13;
    float push = uTaps[i].w * exp(-front * front) * left * left * smoothstep(0.0, 0.12, uTaps[i].z);
    wave += push * cos((gap - uTaps[i].z * 0.75) * 46.0);
    flash += push;
  }
  float edge = off - uBend * (pull * uPresence * 0.8 * (1.0 - uPress) + wave * 0.032);

  float ends = 1.0 - smoothstep(0.55, 1.08, abs(along) / wide);
  float breath = 0.94 + 0.06 * sin(uTime * 0.6 + along * 3.0);
  float power = ends * breath * (1.0 + near * 0.7 + flash * 0.5);
  float line = 0.0045 * (1.0 + near * 1.6 + flash * 0.6);
  /* Outside there is air that carries the light. Inside, the planet swallows most of it. */
  float reach = (edge > 0.0 ? 1.0 : 0.62) * uGlow;
  float far = abs(edge) / max(reach, 0.05);
  float halo = (0.62 * exp(-far * 26.0) + 0.42 * exp(-far * 7.5)) * power;
  float core = exp(-edge * edge / (line * line)) * min(power, 1.3);

  /* Holding lets a sun come up behind the edge, at the place of the pointer. */
  float turn = clamp(handAlong, -wide * 0.8, wide * 0.8) / radius;
  vec2 sun = middle + vec2(sin(turn), cos(turn)) * (radius - 0.08 + uPress * 0.085);
  float away = distance(place, sun);
  float air = smoothstep(-0.003, 0.003, edge);
  float disc = smoothstep(0.076, 0.07, away) * air * smoothstep(0.0, 0.25, uPress);
  halo += uPress * air * (0.55 * exp(-max(away - 0.07, 0.0) * 9.0));

  /* The colors lie along the edge, and drift slowly from side to side. */
  float side = along / wide * 0.5 + 0.5 + 0.13 * sin(uTime * 0.23) + 0.05 * sin(uTime * 0.41 + off * 5.0);
  vec3 color = mix(uColors[0], uColors[1], smoothstep(0.05, 0.5, side));
  color = mix(color, uColors[2], smoothstep(0.5, 0.95, side));

  /* On a dark page the edge burns white. On a light page it would vanish, so it stays colored. */
  float dark = step(0.5, dot(uInk, vec3(0.3, 0.6, 0.1)));
  float heart = clamp(max(core, disc), 0.0, 1.0);
  vec3 light = mix(color, mix(mix(color, uInk, 0.12), vec3(1.0), dark * 0.94), heart);
  /* The sun is warmer than the edge, and a little brighter at its top. */
  vec3 warm = mix(uColors[2], vec3(1.0, 0.86, 0.62), 0.35 + 0.35 * dark + (place.y - sun.y) * 3.0);
  light = mix(light, mix(warm, vec3(1.0), dark * 0.55), disc * (1.0 - clamp(core, 0.0, 1.0)));
  float cover = 1.0 - (1.0 - clamp(halo * mix(0.72, 0.9, dark), 0.0, 1.0)) * (1.0 - heart);
  cover *= smoothstep(-0.5, -0.4, place.y);
  cover += (chance(gl_FragCoord.xy) - 0.5) / 128.0;
  cover = clamp(cover, 0.0, 1.0);
  result = vec4(light * cover, cover);
}
`;
