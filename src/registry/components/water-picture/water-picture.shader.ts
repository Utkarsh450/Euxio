import { shaderNoise } from '@/registry/core/shader';

export const waterPictureShader = /* glsl */ `
${shaderNoise}
uniform float uStrength;
void main() {
  if (uPictureShape == 0.0) {
    result = vec4(0);
    return;
  }
  vec2 place = here(gl_FragCoord.xy);
  /* The slope of the water, from slow swell and from a ring around every tap. */
  float time = uTime * 0.35;
  vec2 swell = vec2(noise(place * 3.0 + 20.0 + time), noise(place * 3.0 + vec2(60.0, 40.0 - time))) - 0.5;
  vec2 slope = swell * 0.35;
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    vec2 apart = place - uTaps[i].xy;
    float far = length(apart) + 0.0001;
    float off = (far - uTaps[i].z * 0.42) / 0.06;
    float wave = sin(off * 2.6) * exp(-off * off * 0.35) * left * left * uTaps[i].w;
    slope += apart / far * wave * smoothstep(0.0, 0.05, far);
  }
  /* Holding makes a lens of the water. */
  vec2 apart = place - uPointer;
  float lens = uPress * uPresence * exp(-dot(apart, apart) * 14.0);
  vec2 seen = place - apart * lens * 0.5 + slope * 0.028 * uStrength;
  float shape = uSize.x / uSize.y;
  vec2 spot = uPictureShape > shape
    ? vec2(seen.x / uPictureShape, seen.y)
    : vec2(seen.x / shape, seen.y * uPictureShape / shape);
  vec3 color = texture(uPicture, spot + 0.5).rgb;
  float shine = dot(slope, normalize(vec2(-0.5, 0.8))) * uStrength;
  color += max(shine, 0.0) * 0.3;
  color *= 1.0 + min(shine, 0.0) * 0.28;
  result = vec4(clamp(color, 0.0, 1.0), 1);
}
`;
