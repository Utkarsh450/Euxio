import { shaderNoise } from '@/registry/core/shader';

export const kaleidoscopeShader = /* glsl */ `
${shaderNoise}
uniform float uMirrors;
uniform float uGlass;
const float HALF = 3.14159265;
vec2 pieceAt(vec2 cell) {
  vec2 own = vec2(chance(cell + 100.0), chance(cell + 163.0));
  return cell + 0.5 + 0.38 * sin(uTime * 0.22 + own * 6.2832);
}
/* Broken glass: every place belongs to the nearest piece. Gives its cell, and how far the next piece is. */
vec4 glass(vec2 place) {
  vec2 cell = floor(place);
  vec2 best = cell;
  vec2 toBest = vec2(9.0);
  float least = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 other = cell + vec2(x, y);
    vec2 way = pieceAt(other) - place;
    float far = dot(way, way);
    if (far < least) { least = far; best = other; toBest = way; }
  }
  float edge = 9.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 other = best + vec2(x, y);
    if (other == best) continue;
    vec2 way = pieceAt(other) - place;
    vec2 apart = way - toBest;
    edge = min(edge, dot(0.5 * (toBest + way), normalize(apart)));
  }
  return vec4(best, edge, dot(toBest, normalize(vec2(0.5, 0.85))));
}
vec3 pick(float roll) {
  vec3 color = roll < 0.34 ? uColors[0] : roll < 0.67 ? uColors[1] : uColors[2];
  return mix(color, uColors[int(fract(roll * 7.3) * 2.999)], 0.18);
}
void main() {
  vec2 place = here(gl_FragCoord.xy);
  float wave = rings(place, 0.7, 0.09);
  float far = length(place) + 0.0001;
  float turn = atan(place.y, place.x) + uTime * 0.045 + uRush * 0.35 + wave * 0.16;
  far *= 1.0 - wave * 0.09;
  /* Two mirrors: every part is the other one turned around. */
  float part = HALF / floor(uMirrors + 0.5);
  turn = abs(mod(turn, 2.0 * part) - part);
  vec2 seen = far * vec2(cos(turn), sin(turn));
  /* The pointer moves the glass behind the mirrors, and holding comes closer. */
  seen *= (4.6 - 2.0 * uPress) / uGlass;
  seen += vec2(50.0, 40.0) + 0.6 * vec2(sin(uTime * 0.09), cos(uTime * 0.07));
  seen += uPointer * uPresence * 1.1;
  vec4 large = glass(seen);
  vec4 small = glass(seen * 2.3 + 17.0);
  float night = step(0.5, dot(uInk, vec3(0.33)));
  float roll = chance(large.xy + 31.0);
  vec3 color = pick(roll);
  float facet = 0.5 - large.w * 1.1;
  color = mix(color, vec3(1), 0.42 * smoothstep(0.4, 1.1, facet));
  /* Shade keeps the hue: darker glass is also richer, so yellow never turns brown. */
  color = mix(color * color * 0.35 + color * 0.6, color * 1.08, smoothstep(-0.15, 0.75, facet));
  /* Some pieces have a second, thinner piece on top. */
  float extra = step(0.5, chance(small.xy + 57.0)) * smoothstep(0.0, 0.06, small.z);
  vec3 thin = pick(chance(small.xy + 77.0));
  color = mix(color, thin * 0.75 + color * 0.35, extra * 0.45);
  color += 0.14 * smoothstep(0.42, 0.7, 0.5 - small.w) * extra;
  /* Bright lead between the pieces, and light that catches on the way out of a tap. */
  float line = 1.0 - smoothstep(0.012, 0.05, large.z);
  color = mix(color, vec3(mix(1.0, 0.03, night)), line * 0.85);
  color += wave * 0.22;
  color *= mix(1.0, 1.12 - 0.42 * smoothstep(0.35, 1.1, far), night);
  result = vec4(clamp(color, 0.0, 1.0), 1);
}
`;
