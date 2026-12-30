import { shaderNoise } from '@/registry/core/shader';

/** A hole that bends the light of a picture around it, with a disc of glowing dust. */
export const blackHoleShader = /* glsl */ `
${shaderNoise}
uniform float uGone;
uniform float uFromX;
uniform float uFromY;
uniform float uMass;
mat2 turned(float angle) { return mat2(cos(angle), -sin(angle), sin(angle), cos(angle)); }
vec2 spotOf(vec2 seen) {
  float shape = uSize.x / uSize.y;
  return 0.5 + (uPictureShape > shape
    ? vec2(seen.x / uPictureShape, seen.y)
    : vec2(seen.x / shape, seen.y * uPictureShape / shape));
}
vec3 stars(vec2 place) {
  vec3 sum = vec3(0);
  for (int i = 0; i < 3; i++) {
    vec2 grid = place * (16.0 + float(i) * 15.0) + float(i) * 31.0;
    vec2 cell = floor(grid);
    float luck = chance(cell);
    vec2 off = fract(grid) - 0.2 - 0.6 * vec2(chance(cell + 5.0), chance(cell + 11.0));
    sum += smoothstep(0.72, 1.0, luck) * exp(-dot(off, off) * 160.0) * mix(vec3(0.7, 0.8, 1), vec3(1, 0.9, 0.75), chance(cell + 17.0));
  }
  return sum * 1.3 + vec3(0.012, 0.012, 0.022);
}
/* Dust that goes around, faster the closer it is. */
float dust(float far, float angle, float inner, float outer) {
  float part = (far - inner) / (outer - inner);
  if (part <= 0.0 || part >= 1.0) return 0.0;
  float spin = angle - uTime * 1.5 / (0.35 + part * 1.4);
  vec2 way = vec2(cos(spin), sin(spin));
  float lanes = 0.35 + 0.65 * noise(vec2(part * 17.0, 3.0)) + 0.5 * noise(way * 2.2 + part * 9.0);
  return lanes * smoothstep(0.0, 0.08, part) * pow(1.0 - part, 1.6) * 1.9;
}
void main() {
  if (uPictureShape == 0.0) {
    result = vec4(0);
    return;
  }
  vec2 place = here(gl_FragCoord.xy);
  vec2 drift = vec2(sin(uTime * 0.23) * 0.2 * uSize.x / uSize.y, sin(uTime * 0.31 + 1.0) * 0.13);
  float eats = smoothstep(0.0, 0.25, uGone);
  vec2 home = mix(mix(drift, uPointer, smoothstep(0.0, 1.0, uPresence)), vec2(uFromX, uFromY), eats * step(0.001, abs(uFromX) + abs(uFromY)));
  /* It grows as it eats, and shivers. */
  float hole = 0.082 * uMass * (1.0 + uPress * 0.35 + 0.75 * smoothstep(0.1, 0.9, uGone)) * (1.0 + 0.02 * sin(uTime * 9.0) * uGone);
  vec2 apart = place - home;
  float far = length(apart) + 0.0001;
  float angle = atan(apart.y, apart.x);

  /* Light that passes close by is bent, so the picture wraps around the hole. */
  float ring = hole * 2.15;
  float bent = far - ring * ring / far;
  float pull = uGone * uGone;
  float shrink = pow(1.0 - min(uGone, 0.9995), 1.9);
  float twist = 0.35 * hole / far + pull * 9.0 * exp(-far * 1.4) + pull * 1.5;
  vec2 way = turned(twist) * (apart / far);
  float tear = 1.0 + pull * 0.35 * (noise(vec2(angle * 3.0, far * 5.0 - uTime * 2.0)) - 0.5);
  vec2 seen = home * (1.0 - pull) + way * bent / shrink * tear;
  vec2 spot = spotOf(seen);
  vec2 rim = min(spot, 1.0 - spot);
  float inside = uGone > 0.0 ? smoothstep(0.0, 0.012 / shrink, min(rim.x, rim.y)) : 1.0;
  /* The colors part a little where the bend is strong. */
  float split = 0.006 * smoothstep(5.0 * hole, hole, far) + pull * 0.012;
  vec3 color = vec3(
    texture(uPicture, spotOf(seen * (1.0 + split))).r,
    texture(uPicture, spot).g,
    texture(uPicture, spotOf(seen * (1.0 - split))).b
  );
  color *= 1.0 + pull * 1.2 * exp(-far * 5.0);
  color = mix(stars(home + way * bent * 0.9 - drift * 0.2), color, inside);
  /* It swallows light around it too. */
  color *= mix(0.18, 1.0, smoothstep(hole, hole * 4.6, far));

  /* The hole itself: nothing. */
  float edge = 1.5 / uSize.y;
  color *= smoothstep(hole * 1.02 - edge, hole * 1.02 + edge + 0.004, far);

  /* The far side of the disc is bent over the top and under the bottom. */
  float lift = dust(far, angle, hole * 1.12, hole * 2.05) * (0.42 + 0.58 * smoothstep(-0.5, 0.9, apart.y / far));
  /* The near side runs in front of it. */
  vec2 flat_ = turned(0.2) * apart;
  vec2 disc = vec2(flat_.x, flat_.y * 7.5);
  float wide = length(disc);
  float front = dust(wide, atan(disc.y, disc.x), hole * 1.25, hole * 4.6);
  front *= 1.0 - step(0.0, flat_.y) * (1.0 - smoothstep(hole * 0.98, hole * 1.1, far));
  /* What comes toward you is brighter. */
  float side = 1.0 - 0.62 * flat_.x / (abs(flat_.x) + hole * 0.9);
  float bright = (lift * 0.95 + front * 1.25) * side * (1.0 + pull * 1.3);
  float photon = exp(-abs(far - hole * 1.07) / (hole * 0.035)) * (0.75 + 0.25 * side);
  float warm = clamp(bright * 0.75, 0.0, 1.0);
  vec3 light = mix(uColors[2], uColors[1], smoothstep(0.0, 0.55, warm)) * bright;
  light += uColors[0] * (pow(warm, 3.0) * 0.9 + photon * 0.9);
  light += uColors[1] * exp(-far / (hole * 1.9)) * 0.22 * smoothstep(hole, hole * 1.3, far);
  color = color * (1.0 - clamp(bright * 0.8, 0.0, 0.9)) + light;
  color += uColors[0] * smoothstep(0.86, 1.0, uGone) * exp(-far * 7.0) * 0.55;
  result = vec4(min(color, 1.0), 1);
}
`;
