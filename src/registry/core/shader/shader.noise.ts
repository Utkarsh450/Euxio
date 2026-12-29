/** Smooth random shapes for a fragment shader: `chance`, `noise` and the softer `layers`. */
export const shaderNoise = /* glsl */ `
float chance(vec2 place) {
  uvec2 cell = uvec2(ivec2(floor(place)));
  uint mixed = cell.x * 0x9E3779B1u ^ cell.y * 0x85EBCA77u;
  mixed ^= mixed >> 15;
  mixed *= 0xC2B2AE3Du;
  mixed ^= mixed >> 13;
  return float(mixed >> 8) / 16777216.0;
}
float noise(vec2 place) {
  vec2 cell = floor(place);
  vec2 part = place - cell;
  part = part * part * part * (part * (part * 6.0 - 15.0) + 10.0);
  return mix(
    mix(chance(cell), chance(cell + vec2(1, 0)), part.x),
    mix(chance(cell + vec2(0, 1)), chance(cell + vec2(1, 1)), part.x),
    part.y
  );
}
float layers(vec2 place) {
  float sum = 0.0;
  float share = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += share * noise(place);
    place = mat2(1.6, 1.2, -1.2, 1.6) * place + 3.7;
    share *= 0.5;
  }
  return sum / 0.9375;
}
`;
