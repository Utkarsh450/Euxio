import { shaderNoise } from '@/registry/core/shader';

/** Lightning in a glass ball. A finger on the glass draws the bolts to it. */
export const plasmaBallShader = /* glsl */ `
${shaderNoise}
uniform float uBolts;
const float BALL = 0.43;
mat2 turned(float angle) { return mat2(cos(angle), -sin(angle), sin(angle), cos(angle)); }
/* How bright a bolt from the middle to 'goal' is at a place. */
vec2 bolt(vec2 place, vec2 goal, float seed, float wild) {
  float long_ = length(goal) + 0.0001;
  vec2 way = goal / long_;
  float along = dot(place, way) / long_;
  float aside = dot(place, vec2(-way.y, way.x));
  float part = clamp(along, 0.0, 1.0);
  float free = sin(part * 3.14159) * 0.75 + part * 0.25;
  float time = uTime * 1.7;
  float bend = (noise(vec2(part * 2.6 - time * 0.55, seed * 7.0 + time * 0.4)) - 0.5) * 0.24
    + (noise(vec2(part * 8.0 - time * 1.4, seed * 13.0 + time)) - 0.5) * 0.085
    + (noise(vec2(part * 24.0 - time * 3.5, seed * 29.0 + time * 2.6)) - 0.5) * 0.028;
  float off = aside - bend * free * wild;
  float beyond = max(max(-along, along - 1.0), 0.0) * long_;
  float far = length(vec2(off, beyond));
  /* A thinner branch leaves it halfway. */
  float fork = clamp((part - 0.45) / 0.55, 0.0, 1.0);
  float side = fract(seed * 3.7) > 0.5 ? 1.0 : -1.0;
  float branch = abs(off - side * fork * (0.09 + 0.05 * noise(vec2(part * 9.0 - time, seed * 41.0)))) + beyond + (1.0 - smoothstep(0.0, 0.03, fork)) * 0.05;
  float thin = mix(0.0021, 0.0013, part);
  float beat = 0.7 + 0.3 * noise(vec2(uTime * 13.0, seed * 17.0));
  float core = thin / (far + thin * 0.45) + 0.4 * thin / (branch + thin * 0.8);
  float glow = exp(-far * 26.0) + 0.35 * exp(-branch * 40.0);
  return vec2(core * core * 0.6 + core * 0.16, glow) * beat;
}
void main() {
  vec2 place = here(gl_FragCoord.xy);
  float far = length(place);
  float pixel = 1.5 / uSize.y;
  float inside = 1.0 - smoothstep(BALL - pixel, BALL + pixel, far);
  if (far > BALL + 0.09) {
    result = vec4(0);
    return;
  }
  float deep = sqrt(max(0.0, 1.0 - far * far / (BALL * BALL)));
  vec2 finger = uPointer * min(1.0, BALL * 0.985 / (length(uPointer) + 0.0001));
  float touch = uPresence * smoothstep(BALL + 0.22, BALL, length(uPointer));

  /* The gas is never quite dark. */
  float gas = layers(place * 4.5 + vec2(uTime * 0.16, -uTime * 0.12));
  vec3 color = vec3(0.018, 0.012, 0.035) + uColors[2] * (0.1 + 0.34 * gas * gas) * (0.35 + 0.65 * deep);
  vec2 light = vec2(0);
  for (int i = 0; i < 10; i++) {
    float number = float(i);
    float there = clamp(uBolts - number, 0.0, 1.0);
    if (there <= 0.0) break;
    float seed = chance(vec2(number + 2.0, 7.0)) + 0.13;
    float angle = number * 2.39996 + (noise(vec2(uTime * 0.23, number * 9.0)) - 0.5) * 3.4 + uTime * 0.05;
    /* Some end on the side of the ball that faces you. */
    float reach = BALL * mix(0.62, 0.985, chance(vec2(number, floor(uTime * 0.4 + seed * 5.0))));
    reach = mix(BALL * 0.985, reach, step(0.6, seed));
    vec2 goal = vec2(cos(angle), sin(angle)) * reach;
    /* Most of them jump to the finger, and press together when it is held. */
    float drawn = touch * smoothstep(0.15, 0.5, 1.0 - number / max(uBolts, 1.0) + uPress * 0.6);
    vec2 beside = turned((seed - 0.6) * 0.26 * (1.0 - uPress)) * finger;
    goal = mix(goal, beside, drawn);
    light += bolt(place, goal, seed, 1.0 - 0.45 * uPress * touch) * there * (1.0 + drawn * uPress * 0.7);
  }
  light = min(light, vec2(3.0, 2.2));
  color += uColors[1] * light.y * 0.42 + mix(uColors[1], uColors[0], clamp(light.x, 0.0, 1.0)) * light.x;

  /* Where the glass is touched it lights up. */
  float near = distance(place, finger);
  color += (uColors[0] * exp(-near * 70.0) + uColors[1] * exp(-near * 17.0) * 0.55) * touch * (0.6 + uPress * 0.9);

  /* The metal ball in the middle. */
  float core = smoothstep(0.062 + pixel, 0.062 - pixel, far);
  float round_ = sqrt(max(0.0, 1.0 - far * far / 0.0039));
  vec3 metal = mix(uColors[1] * 0.55, vec3(0.05, 0.04, 0.08), round_) + uColors[0] * exp(-distance(place, vec2(-0.02, 0.025)) * 80.0) * 0.7;
  color = mix(color + uColors[1] * exp(-max(far - 0.06, 0.0) * 22.0) * 0.6, metal, core);

  /* The glass: a bright rim, and a window in it. */
  float rim = pow(1.0 - deep, 3.2);
  color += mix(uColors[2], vec3(1), 0.35) * rim * 0.62;
  vec2 pane = turned(0.55) * (place - vec2(-0.17, 0.235));
  color += vec3(0.85, 0.9, 1) * exp(-pow(abs(pane.x) / 0.1, 3.0) - pow(abs(pane.y) / 0.032, 2.0)) * 0.34;
  color += vec3(0.7, 0.75, 1) * exp(-distance(place, vec2(0.2, -0.29)) * 24.0) * 0.12;

  float halo = exp(-(far - BALL) * 34.0) * (1.0 - inside) * smoothstep(BALL + 0.09, BALL + 0.03, far) * 0.4;
  color = 1.0 - exp(-color * 1.35);
  result = vec4(color * inside + uColors[1] * halo, max(inside, halo));
}
`;
