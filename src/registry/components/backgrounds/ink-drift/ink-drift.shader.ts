import { shaderNoise } from '@/registry/core/shader';

export const inkDriftShader = /* glsl */ `
${shaderNoise}
uniform float uScale;
uniform float uStrength;
void main() {
  vec2 place = here(gl_FragCoord.xy);
  vec2 apart = place - uPointer;
  float close = uPresence * exp(-dot(apart, apart) * 9.0);
  /* Moving drags the ink along, and holding turns it into a whirl. */
  float stir = close * (1.5 + uPress * 3.0);
  apart -= uDrag * close * 0.1;
  place = uPointer + mat2(cos(stir), sin(stir), -sin(stir), cos(stir)) * apart;
  place = place * uScale + 40.0;
  float time = uTime * 0.07;
  vec2 bend = vec2(layers(place + vec2(time, -time)), layers(place + vec2(5.2, 1.3 - time)));
  vec2 flow = vec2(
    layers(place + 2.8 * bend + vec2(1.7 + time, 9.2)),
    layers(place + 2.8 * bend + vec2(8.3, 2.8 - time))
  );
  float ink = layers(place + 2.6 * flow);
  vec3 color = mix(uColors[0], uColors[1], smoothstep(0.36, 0.62, flow.x));
  color = mix(color, uColors[2], smoothstep(0.46, 0.68, bend.y));
  float cover = smoothstep(0.3, 0.66, ink) * uStrength;
  /* Every tap is a drop that spreads, with the same ragged edge as the rest. */
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    float reach = 0.42 * (1.0 - exp(-uTaps[i].z * 2.4));
    float edge = distance(here(gl_FragCoord.xy), uTaps[i].xy) + (flow.x - 0.5) * 0.45 * reach / 0.42;
    float drop = smoothstep(reach, reach * 0.35, edge) * left * uTaps[i].w;
    color = mix(color, uColors[i % 3], drop * 0.85);
    cover = max(cover, drop * uStrength);
  }
  cover += (chance(gl_FragCoord.xy) - 0.5) / 96.0;
  cover = clamp(cover, 0.0, 1.0);
  result = vec4(color * cover, cover);
}
`;
