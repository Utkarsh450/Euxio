import { shaderNoise } from '@/registry/core/shader';

export const starRushShader = /* glsl */ `
${shaderNoise}
uniform float uDensity;
void main() {
  /* The flight goes toward the pointer. A tap bends the light around it. */
  vec2 place = here(gl_FragCoord.xy);
  float bend = rings(place, 0.7, 0.1);
  place -= uPointer * uPresence * 0.45;
  vec2 ahead = normalize(place + 0.0001);
  place -= ahead * bend * 0.07;
  vec2 across = vec2(-ahead.y, ahead.x);
  float travel = uTime * 0.05 + uRush * 0.75;
  float stretch = 1.0 + uPress * uPress * 13.0;
  vec4 light = vec4(0);
  for (int i = 0; i < 9; i++) {
    float turn = float(i) / 9.0 + travel;
    float depth = fract(turn);
    float scale = 0.7 + 13.0 * (1.0 - depth);
    vec2 field = place * scale + vec2(float(i) * 17.3, floor(turn) * 31.7) + 200.0;
    vec2 cell = floor(field);
    if (chance(cell + 91.0) > uDensity) continue;
    vec2 part = field - cell;
    vec2 apart = part - 0.3 - 0.4 * vec2(chance(cell + 7.0), chance(cell + 13.0));
    float size = max(0.018 + 0.03 * chance(cell + 3.0), 1.1 * scale * uPixel / uSize.y);
    float far = length(vec2(dot(apart, ahead) / stretch, dot(apart, across)));
    float star = smoothstep(size, size * 0.25, far);
    /* Long trails end softly before the border of their cell. */
    vec2 room = min(part, 1.0 - part);
    float inside = min(room.x, room.y);
    star *= smoothstep(0.0, 0.12, inside);
    star += 0.16 * exp(-far * far / (size * size * 6.0)) * smoothstep(0.02, 0.3, inside);
    star *= smoothstep(0.0, 0.3, depth) * smoothstep(1.0, 0.88, depth);
    star = clamp(star * (1.0 + bend * 2.0), 0.0, 1.0);
    vec3 color = mix(uInk, uColors[int(chance(cell + 23.0) * 2.999)], 0.72);
    light += (1.0 - light.a) * vec4(color * star, star);
  }
  result = clamp(light, 0.0, 1.0);
}
`;
