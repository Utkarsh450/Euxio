import { shaderNoise } from '@/registry/core/shader';

export const contourMapShader = /* glsl */ `
${shaderNoise}
uniform float uScale;
uniform float uLines;
void main() {
  vec2 place = here(gl_FragCoord.xy);
  vec2 apart = place - uPointer;
  float hill = uPresence * exp(-dot(apart, apart) * 11.0);
  vec2 ground = place * uScale + 20.0;
  float time = uTime * 0.05;
  float height = 0.7 * noise(ground + vec2(time, time * 0.6));
  height += 0.3 * noise(ground * 2.1 + vec2(-time, 7.0 + time));
  /* Holding turns the hill into a mountain, and a tap shakes the ground. */
  float quake = rings(place, 0.55, 0.09);
  height += hill * (0.42 + uPress * 0.6) + quake * 0.13;
  float level = height * uLines;
  float width = max(fwidth(level), 0.0001);
  float line = 1.0 - smoothstep(0.35, 1.35, abs(fract(level - 0.5) - 0.5) / width);
  float major = 1.0 - smoothstep(0.7, 1.9, abs(fract(level / 5.0 - 0.5) - 0.5) * 5.0 / width);
  float cover = max(line * 0.3, major * 0.62);
  cover = clamp(cover * (1.0 + hill * 1.4 + quake), 0.0, 1.0);
  vec3 color = mix(uInk, uColors[0], smoothstep(0.08, 0.5, hill + quake * 0.6));
  result = vec4(color * cover, cover);
}
`;
