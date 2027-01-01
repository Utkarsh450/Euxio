import { shaderNoise } from '@/registry/core/shader';

export const lightCurtainShader = /* glsl */ `
${shaderNoise}
uniform float uHeight;
void main() {
  vec2 place = here(gl_FragCoord.xy);
  float time = uTime * 0.12;
  float across = place.x - uPointer.x;
  float near = uPresence * exp(-across * across * 14.0) * (1.0 + uPress * 1.4);
  /* A tap sends a gust along the curtain, to both sides. */
  float gust = 0.0;
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    float off = (abs(place.x - uTaps[i].x) - uTaps[i].z * 0.8) / 0.16;
    gust += uTaps[i].w * exp(-off * off) * left;
  }
  vec4 light = vec4(0);
  for (int i = 0; i < 3; i++) {
    float turn = float(i);
    float sway = noise(vec2(place.x * 1.5 + turn * 9.0 + 30.0, time + turn * 4.0 + 10.0)) - 0.5;
    float hem = -0.34 + 0.13 * turn + sway * 0.42 + near * 0.16 + gust * 0.12;
    float above = place.y - hem;
    float fold = place.x * 9.0 + sway * 16.0 + across * near * 10.0 + (gust * 2.5 - uDrag.x * near) * 1.6 + turn * 17.0 + 60.0;
    float rays = 0.3 + 0.7 * noise(vec2(fold, time * 2.0 + 5.0)) * (0.65 + 0.35 * noise(vec2(fold * 4.0, time * 3.0)));
    float body = smoothstep(-0.015, 0.05, above) * exp(-max(above, 0.0) * (2.6 / uHeight));
    float glow = clamp(body * rays * (0.95 + near * 0.4 + gust * 0.9), 0.0, 1.0);
    vec3 color = mix(uColors[i], uColors[(i + 1) % 3], clamp(above * 1.5, 0.0, 1.0));
    light += (1.0 - light.a) * vec4(color * glow, glow);
  }
  float grain = (chance(gl_FragCoord.xy) - 0.5) / 96.0 * light.a;
  result = clamp(light + grain, 0.0, 1.0);
}
`;
