import { shaderNoise } from '@/registry/core/shader';

export const quicksilverShader = /* glsl */ `
${shaderNoise}
uniform float uDrop;
uniform float uTint;
/* Every drop adds to the field. The metal is where the field is above 1, so close drops melt together. */
void add(vec2 apart, float radius, inout float field, inout vec2 slope, inout float sizes) {
  float far = dot(apart, apart) + 0.0002;
  float part = radius * radius / far;
  field += part;
  slope += apart * part / far;
  sizes += part * radius;
}
/* A studio with soft lamps, as the metal sees it. */
vec3 studio(vec3 ray) {
  float warp = noise(ray.xy * 1.6 + 20.0 + uTime * 0.05);
  float band = 0.5 + 0.5 * sin(ray.y * 5.5 + ray.x * 1.6 + warp * 3.0);
  float light = 0.08 + 0.92 * smoothstep(0.25, 0.85, band);
  light *= 0.72 + 0.28 * smoothstep(-0.8, 0.6, ray.y);
  vec3 hue = mix(uColors[0], uColors[1], smoothstep(-0.7, 0.7, ray.x + warp - 0.5));
  hue = mix(hue, uColors[2], smoothstep(0.1, 0.9, ray.y));
  return mix(vec3(light), hue * (0.25 + 0.95 * light), uTint);
}
void main() {
  vec2 place = here(gl_FragCoord.xy);
  float wide = uSize.x / uSize.y * 0.46;
  float field = 0.0;
  vec2 slope = vec2(0);
  float sizes = 0.0;
  for (int i = 0; i < 8; i++) {
    float own = float(i);
    float pace = uTime * (0.13 + 0.035 * mod(own * 1.7, 3.0));
    vec2 middle = vec2(sin(pace + own * 2.4) * wide, cos(pace * 1.27 + own * 1.9) * 0.4);
    add(place - middle, uDrop * (0.07 + 0.055 * chance(vec2(own, 4.0))), field, slope, sizes);
  }
  add(place - uPointer, uDrop * uPresence * (0.085 + 0.11 * uPress), field, slope, sizes);
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    float grown = 1.0 - exp(-uTaps[i].z * 9.0);
    add(place - uTaps[i].xy, uDrop * 0.13 * uTaps[i].w * grown * sqrt(left), field, slope, sizes);
  }
  float edge = max(fwidth(field), 0.0001);
  float cover = smoothstep(-0.5, 0.9, (field - 1.0) / edge);
  /* Round like a ball at the rim, and level where drops meet, so no point is pinched. */
  float full = max(field, 1.0);
  float lean = min(length(slope) * (sizes / max(field, 0.0001)) / (full * full), 1.0);
  lean = mix(lean, sqrt(1.0 / full), smoothstep(0.7, 1.0, 1.0 / full));
  vec2 side = normalize(slope + 0.00001) * lean;
  float depth = sqrt(max(1.0 - lean * lean, 0.0));
  vec3 normal = normalize(vec3(side, depth + 0.12));
  vec3 ray = reflect(vec3(0, 0, -1), normal);
  vec3 color = studio(ray);
  color += pow(max(dot(normal, normalize(vec3(-0.45, 0.65, 0.6))), 0.0), 42.0);
  color = mix(color, vec3(0.1), smoothstep(0.35, 0.0, depth) * 0.45);
  result = vec4(clamp(color, 0.0, 1.0) * cover, cover);
}
`;
