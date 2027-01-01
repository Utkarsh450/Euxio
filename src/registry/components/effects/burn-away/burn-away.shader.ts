import { shaderNoise } from '@/registry/core/shader';

/** Fire that eats a picture. What is burned is see-through, so the next picture shows. */
export const burnAwayShader = /* glsl */ `
${shaderNoise}
uniform float uGone;
uniform float uFromX;
uniform float uFromY;
uniform float uRagged;
vec3 photo(vec2 seen) {
  float shape = uSize.x / uSize.y;
  vec2 spot = uPictureShape > shape
    ? vec2(seen.x / uPictureShape, seen.y)
    : vec2(seen.x / shape, seen.y * uPictureShape / shape);
  return texture(uPicture, spot + 0.5).rgb;
}
/* How far a place is from the fire. Below 0 it has burned. */
float left(vec2 place, float front) {
  float far = distance(place, vec2(uFromX, uFromY));
  float torn = (layers(place * 3.2 + 9.0) - 0.5) * 0.62 + (layers(place * 13.0) - 0.5) * 0.13;
  /* It always starts right where it was lit. */
  return far + torn * uRagged * smoothstep(0.0, 0.4, far) - front;
}
void main() {
  if (uPictureShape == 0.0) {
    result = vec4(0);
    return;
  }
  vec2 place = here(gl_FragCoord.xy);
  if (uGone <= 0.0) {
    result = vec4(photo(place), 1);
    return;
  }
  vec2 wide = vec2(uSize.x / uSize.y, 1) * 0.5;
  float reach = length(wide + abs(vec2(uFromX, uFromY))) + 0.42 * uRagged;
  float front = uGone * reach;
  float away = left(place, front);
  float flicker = 0.72 + 0.28 * noise(place * 26.0 + vec2(0, -uTime * 5.0));

  /* The air over the fire is hot, so the picture trembles there. */
  float heat = exp(-max(away, 0.0) * 13.0);
  vec2 shake = vec2(noise(place * 17.0 - vec2(0, uTime * 3.0)), noise(place * 17.0 + 40.0 - vec2(0, uTime * 3.0))) - 0.5;
  vec3 paper = photo(place + shake * heat * 0.02);
  float scorch = smoothstep(0.2, 0.03, away + (noise(place * 40.0) - 0.5) * 0.03);
  float gray = dot(paper, vec3(0.3, 0.6, 0.1));
  paper = mix(paper, vec3(0.42, 0.23, 0.1) * (0.35 + gray), scorch * 0.85);
  paper = mix(paper, vec3(0.025, 0.018, 0.016), smoothstep(0.075, 0.018, away));

  /* A thin skin of ash hangs on behind the edge, with embers in it. */
  float ash = smoothstep(-0.085, -0.01, away) * smoothstep(0.42, 0.62, noise(place * 48.0) * 0.6 + noise(place * 19.0) * 0.5);
  float solid = away > 0.0 ? 1.0 : ash * 0.92;
  vec3 color = away > 0.0 ? paper : vec3(0.05, 0.04, 0.04);
  float vein = away < 0.0 ? smoothstep(0.55, 0.9, noise(place * 60.0 + uTime * 0.6)) * ash : 0.0;

  /* The burning line: white, then yellow, then red. */
  float line = exp(-abs(away - 0.004) * 260.0);
  float glow = exp(-abs(away) * 34.0);
  vec3 fire = (uColors[0] * line * 1.7 + uColors[1] * (glow * 0.75 + vein * 1.6) + uColors[2] * exp(-abs(away) * 11.0) * 0.4) * flicker;

  /* Sparks rise from it, each in a cell of its own. */
  vec3 sparks = vec3(0);
  for (int i = 0; i < 4; i++) {
    float size = 9.0 + float(i) * 5.0;
    vec2 grid = place * size + vec2(sin(uTime * 0.9 + float(i) * 2.0 + place.y * 5.0) * 0.5, -uTime * (2.4 + float(i) * 0.9));
    vec2 cell = floor(grid);
    float luck = chance(cell + float(i) * 57.0);
    if (luck < 0.72) continue;
    vec2 spot = fract(grid) - 0.5 - (vec2(chance(cell + 3.0), chance(cell + 8.0)) - 0.5) * 0.7;
    float from = left(place - vec2(0, 0.1), front);
    float near = smoothstep(-0.34, -0.02, from) * smoothstep(0.24, 0.02, from);
    float dot_ = exp(-dot(spot, spot) * (190.0 - float(i) * 20.0));
    sparks += mix(uColors[1], uColors[0], dot_) * dot_ * near * (0.7 + luck);
  }
  float alive = smoothstep(0.0, 0.03, uGone) * smoothstep(1.0, 0.93, uGone);
  vec3 light = (fire + sparks * 1.6) * alive;
  float cover = solid * smoothstep(1.0, 0.985, uGone);
  /* Light needs no paper behind it. */
  float shine = clamp(max(light.r, max(light.g, light.b)), 0.0, 1.0);
  result = vec4(min(color * cover + light, 1.0), max(cover, shine * 0.85));
}
`;
