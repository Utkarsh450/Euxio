const common = `#version 300 es
precision highp float;
`;

/** Moves every grain on by one frame. Each has a home on the ball, and a spring of its own to it. */
export const moveVertex = `${common}
layout(location=0) in vec4 aPlace;
layout(location=1) in vec3 aSpeed;
out vec4 vPlace;
out vec3 vSpeed;
uniform float uCount, uTime, uStep, uSwell, uForce, uHold, uBurst, uStill;
uniform vec4 uTouch, uHit;
uniform vec3 uDrag;
float hash(vec3 p) { p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  float id = float(gl_VertexID), chance = aPlace.w;
  // Evenly around the ball, as seeds sit in a sunflower.
  float y = 1.0 - (id + 0.5) / uCount * 2.0;
  float around = id * 2.39996323;
  vec3 home = vec3(cos(around) * sqrt(1.0 - y * y), y, sin(around) * sqrt(1.0 - y * y));
  float wave = noise(home * 1.7 + vec3(0.0, uTime * 0.22, uTime * 0.1)) - 0.5;
  wave += (noise(home * 4.1 - uTime * 0.3) - 0.5) * 0.28;
  vec3 goal = home * (1.0 + wave * 0.032 * uSwell);
  // Held, everything is drawn into a small, quick core.
  vec3 place = aPlace.xyz, speed = aSpeed;
vec3 axis = normalize(vec3(0.25, 1.0, 0.1));
  float whirl = uTime * 7.0;
  // Around the axis by that much: every home turns with the core.
  vec3 turned = home * cos(whirl) + cross(axis, home) * sin(whirl) + axis * dot(axis, home) * (1.0 - cos(whirl));
  goal = mix(goal, turned * (0.27 + chance * 0.07), uHold);
  if (uStill > 0.5) { vPlace = vec4(goal, chance); vSpeed = vec3(0.0); return; }

  float stiff = mix(9.0, 30.0, chance * chance) + uHold * 90.0;
  vec3 push = (goal - place) * stiff - speed * mix(2.6, 5.2, chance);
  // The pointer parts them, drags them along, and leaves a whirl behind it.
  vec3 away = place - uTouch.xyz;
  float close = exp(-dot(away, away) / 0.034) * uTouch.w * uForce;
  push += normalize(away + 0.0001) * close * 19.0;
  push += uDrag * close * (9.0 + chance * 9.0);
  push += cross(home, away) * close * 42.0;
  // Squeezed, they keep up with their homes.
  push += (cross(axis, turned) * 7.0 * 0.3 - speed) * uHold * 9.0;
  // A click runs over the ball as a ring.
  if (uHit.w < 2.5) {
    vec3 from = normalize(uHit.xyz);
    float angle = acos(clamp(dot(home, from), -1.0, 1.0));
    float front = angle - uHit.w * 2.5;
    push += home * exp(-front * front / 0.012) * exp(-uHit.w * 1.1) * (13.0 + 42.0 * chance * chance * chance) * uForce;
  }
  speed += push * uStep;
  vec3 wild = vec3(hash(home * 91.0), hash(home * 57.0 + 3.0), hash(home * 33.0 + 7.0)) - 0.5;
  speed += (home * (1.6 + chance * chance * 5.2) + wild * 2.2) * uBurst;
  vPlace = vec4(place + speed * uStep, chance);
  vSpeed = speed;
}`;
export const moveFragment = `${common}
out vec4 result;
void main() { result = vec4(0.0); }`;

export const grainVertex = `${common}
layout(location=0) in vec4 aPlace;
layout(location=1) in vec3 aSpeed;
uniform mat3 uTurn;
uniform vec2 uView;
uniform float uScale, uGrain, uPixel, uSeen;
uniform vec3 uTop, uBottom, uFlying, uInk;
out vec4 vColor;
void main() {
  vec3 at = uTurn * aPlace.xyz;
  // What flies at the eye does not become a balloon.
  float deep = 3.4 / (3.4 - min(at.z, 1.35));
  gl_Position = vec4(at.xy * deep * uScale / uView * 2.0, 0.0, 1.0);
  float front = smoothstep(-1.0, 1.0, at.z);
  float fast = smoothstep(0.35, 2.6, length(aSpeed));
  float chance = aPlace.w;
  // Light from the upper left makes it round: in the shade the grains are finer.
  float day = clamp(dot(normalize(at + 0.0001), normalize(vec3(-0.55, 0.7, 0.62))) * 0.5 + 0.5, 0.0, 1.0);
  float size = uGrain * uPixel * deep * (0.42 + 0.95 * day * day + chance * chance * 0.35 + fast * 0.3);
  gl_PointSize = max(1.0, size);
  vec3 color = mix(uBottom, uTop, smoothstep(-0.85, 0.85, at.y * 0.8 - at.x * 0.45));
  color = mix(color, uFlying, fast * 0.9);
  // The nearest take a little of the text color, so that the ball has a firm front in any theme.
  color = mix(color, uInk, front * front * 0.28 * (1.0 - fast));
  // Seen along its edge there are more of them, and it becomes a clear line by itself.
  vColor = vec4(color, mix(0.07, 1.0, front * front) * min(1.0, size) * uSeen * (1.0 - smoothstep(1.3, 2.6, at.z)));
}`;
export const grainFragment = `${common}
in vec4 vColor;
out vec4 result;
void main() {
  float alpha = smoothstep(1.0, 0.62, length(gl_PointCoord - 0.5) * 2.0) * vColor.a;
  result = vec4(vColor.rgb * alpha, alpha);
}`;
