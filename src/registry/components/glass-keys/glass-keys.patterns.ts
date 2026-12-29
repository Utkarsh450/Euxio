/** What lives inside the glass. `kind` is one of six, and `key` turns the colors around. */
export const glassPatterns = /* glsl */ `
vec3 hue(int at) { return uColors[at % 3]; }
/* Almost black. A dark yellow would look like mud, so it takes little from the color. */
vec3 night(vec3 color) { return color * 0.05 + vec3(0.016, 0.016, 0.032); }

/* Curtains of light, as in a northern sky. */
vec3 curtains(vec2 at, vec3 a, vec3 b, vec3 c) {
  float bent = at.x + 0.22 * sin(at.y * 2.1 + uTime * 0.5) + 0.3 * noise(vec2(at.y * 1.2, uTime * 0.2));
  float folds = pow(noise(vec2(bent * 5.0 + 9.0, uTime * 0.35)), 1.6) * 1.5;
  float fall = smoothstep(-1.1, -0.35, at.y) * smoothstep(1.2, -0.1, at.y);
  vec3 color = mix(a, b, smoothstep(-0.5, 0.8, at.y + 0.3 * sin(bent * 3.0)));
  return night(a) + color * folds * fall * 1.7 + c * pow(folds, 4.0) * fall * 0.4;
}
/* Warm drops that rise, meet and part. */
vec3 lava(vec2 at, vec3 a, vec3 b, vec3 c) {
  float sum = 0.0;
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 drop = vec2(0.5 * sin(n * 2.4 + uTime * 0.23), 0.62 * sin(n * 1.7 + uTime * (0.31 + 0.05 * n)));
    vec2 off = at - drop;
    sum += (0.1 + 0.03 * sin(n * 5.0)) / (dot(off, off) + 0.04);
  }
  float body = smoothstep(0.85, 1.05, sum);
  vec3 hot = mix(a, c, smoothstep(1.0, 2.6, sum));
  return mix(night(b) + mix(a, b, 0.3) * 0.34 * smoothstep(0.35, 0.95, sum), hot, body) + c * 0.55 * exp(-pow((sum - 1.0) * 6.0, 2.0));
}
/* Ink that was drawn through water. */
vec3 marble(vec2 at, vec3 a, vec3 b, vec3 c) {
  vec2 bent = at * 0.9 + 0.8 * vec2(layers(at * 1.1 + uTime * 0.06), layers(at * 1.1 + 7.0 - uTime * 0.05));
  float vein = 0.5 + 0.5 * sin(layers(bent * 1.1) * 13.0 + uTime * 0.35);
  vec3 color = mix(vec3(0.97), mix(c, vec3(1.0), 0.45), smoothstep(0.1, 0.3, vein));
  color = mix(color, a, smoothstep(0.42, 0.5, vein));
  color = mix(color, b, smoothstep(0.7, 0.78, vein));
  return mix(color, vec3(0.97), smoothstep(0.93, 0.97, vein));
}
/* A flower that opens and closes. */
vec3 petals(vec2 at, vec3 a, vec3 b, vec3 c) {
  float far = length(at);
  float turn = atan(at.y, at.x) + uTime * 0.12;
  vec3 color = night(a);
  for (int i = 3; i >= 0; i--) {
    float n = float(i);
    float reach = (0.32 + 0.3 * n) * (1.0 + 0.07 * sin(uTime * 0.8 - n));
    float leaf = reach * (0.62 + 0.38 * abs(cos((turn + n * 0.42) * 3.0)));
    float in1 = smoothstep(0.03, -0.03, far - leaf);
    /* Two of the colors in turn, because all three together turn gray. */
    vec3 tint = mod(n, 2.0) < 0.5 ? b : c;
    float rim = far / max(leaf, 0.1);
    color = mix(color, tint * (0.3 + 0.75 * rim) + 0.4 * pow(rim, 7.0), in1);
  }
  return color + 0.8 * exp(-far * far * 60.0);
}
/* Rows of beads that swell as a wave runs through them. */
vec3 beads(vec2 at, vec3 a, vec3 b, vec3 c) {
  vec2 grid = at * 5.2 + vec2(0.0, uTime * 0.12);
  grid.x += 0.5 * mod(floor(grid.y), 2.0);
  vec2 cell = floor(grid);
  float wave = 0.5 + 0.5 * sin(cell.x * 0.8 + cell.y * 0.6 - uTime * 1.3 + 3.0 * noise(cell * 0.3));
  vec2 off = fract(grid) - 0.5;
  float size = mix(0.14, 0.47, wave);
  float bead = smoothstep(size, size - 0.07, length(off));
  float lit = 0.62 + 0.5 * dot(off, vec2(-0.7, 0.9));
  return mix(night(a) + mix(a, b, 0.5) * 0.1, mix(a, mix(b, c, wave), wave) * lit * 1.35, bead);
}
/* Silk that runs along the bar. */
vec3 ribbons(vec2 at, vec3 a, vec3 b, vec3 c) {
  vec3 color = vec3(0.96) - 0.06 * at.y;
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float middle = 0.62 * sin(at.x * (0.55 + 0.11 * n) + n * 1.9 + uTime * (0.28 + 0.05 * n));
    float width = 0.2 + 0.14 * sin(at.x * 0.7 + n * 2.3 - uTime * 0.2);
    float side = (at.y - middle) / width;
    vec3 tint = i % 3 == 0 ? a : i % 3 == 1 ? b : c;
    color = mix(color, mix(tint * 0.82, mix(tint, vec3(1.0), 0.42), smoothstep(-1.0, 1.0, side)), smoothstep(1.0, 0.86, abs(side)) * 0.94);
  }
  return color;
}
vec3 pattern(int kind, int key, vec2 at) {
  vec3 a = hue(key), b = hue(key + 1), c = hue(key + 2);
  if (kind == 0) return curtains(at, a, b, c);
  if (kind == 1) return lava(at, a, b, c);
  if (kind == 2) return marble(at, a, b, c);
  if (kind == 3) return petals(at, a, b, c);
  if (kind == 4) return beads(at, a, b, c);
  return ribbons(at, a, b, c);
}
`;
