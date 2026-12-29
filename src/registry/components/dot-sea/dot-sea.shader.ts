import { shaderNoise } from '@/registry/core/shader';

export const dotSeaShader = /* glsl */ `
${shaderNoise}
uniform float uGap;
void main() {
  float gap = uGap * uPixel;
  vec2 cell = floor(gl_FragCoord.xy / gap);
  vec2 middle = (cell + 0.5) * gap;
  vec2 place = here(middle);
  float time = uTime * 0.7;
  float swell = noise(place * 1.7 + vec2(time * 0.22 + 20.0, 30.0 - time * 0.12));
  float wave = 0.5 + 0.5 * sin(place.x * 2.6 + place.y * 3.4 + swell * 7.0 - time);
  wave = wave * wave * (0.45 + 0.55 * swell);
  float far = distance(place, uPointer);
  float ring = 0.5 + 0.5 * sin(far * 30.0 - uTime * 5.0);
  float splash = uPresence * exp(-far * far * 12.0);
  wave = clamp(mix(wave, 0.3 + 0.7 * ring, splash), 0.0, 1.0);
  /* A tap is a stone: two rings, one behind the other. Holding opens a drain. */
  float stone = rings(place, 0.5, 0.05) + 0.6 * rings(place, 0.32, 0.04);
  wave = clamp(wave + stone, 0.0, 1.0);
  float drain = uPress * uPresence;
  wave *= 1.0 - drain * exp(-far * far * 90.0);
  wave = clamp(wave + drain * exp(-pow((far - 0.17) / 0.05, 2.0)), 0.0, 1.0);
  float radius = gap * mix(0.07, 0.43, wave);
  float dot_ = 1.0 - smoothstep(radius - 0.75, radius + 0.75, distance(gl_FragCoord.xy, middle));
  float cover = dot_ * mix(0.22, 1.0, wave);
  vec3 color = mix(uInk, uColors[0], smoothstep(0.32, 0.72, wave));
  result = vec4(color * cover, cover);
}
`;
