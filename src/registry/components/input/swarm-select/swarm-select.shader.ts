export const MOST = 8;

/**
 * Every spark knows its place in the list. Where it is now follows from the time alone, so the
 * swarm can turn around at any moment, and costs the page nothing but one number.
 */
export const swarmVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 aSpark;
uniform vec2 uRoom;
uniform vec4 uList;
uniform vec3 uDoor;
uniform float uTime, uOpen, uGone, uPixel, uRows;
uniform vec3 uHues[${MOST}];
uniform vec3 uChosen;
uniform float uRow;
out vec4 vColor;
out float vHot;
float wave(float a) { return sin(a) * 0.5 + sin(a * 1.7 + 1.3) * 0.3 + sin(a * 2.9 + 4.1) * 0.2; }
vec2 stream(vec2 p, float t) {
  return vec2(wave(p.y * 0.021 + t * 1.9) + wave(p.y * 0.047 - t * 1.3) * 0.6,
              wave(p.x * 0.019 - t * 1.6) + wave(p.x * 0.043 + t * 1.1) * 0.6);
}
void main() {
  vec2 home = uList.xy + aSpark.xy * uList.zw;
  float chance = aSpark.z, other = aSpark.w;
  vec2 at;
  float seen, heat, size;
  vec3 own = uHues[int(min(floor(aSpark.y * uRows), uRows - 1.0))];
  own = mix(own, vec3(1.0), (chance - 0.5) * 0.5 * step(0.5, chance));
  vec3 color;
  if (uGone < 0.0) {
    // Out of the door, in a swirl, and down to its place. The upper rows are built first.
    float late = aSpark.y * 0.42 + chance * 0.16;
    float part = clamp((uOpen - late) / 0.42, 0.0, 1.0);
    float soft = 1.0 - pow(1.0 - part, 3.0);
    vec2 door = uDoor.xy + vec2((other - 0.5) * 26.0, 4.0);
    vec2 middle = vec2(mix(door.x, uList.x + uList.z * 0.5, 0.5), mix(door.y, home.y, 0.55));
    float side = other < 0.5 ? -1.0 : 1.0;
    middle.x += side * (70.0 + chance * 90.0) * (0.35 + aSpark.y);
    at = mix(mix(door, middle, soft), mix(middle, home, soft), soft);
    float loose = (1.0 - soft) * smoothstep(0.0, 0.15, part);
    at += stream(at + chance * 30.0, uTime) * loose * 46.0;
    // It melts into the list that appears behind it.
    seen = smoothstep(0.0, 0.04, part) * (1.0 - smoothstep(0.93, 1.0, soft));
    heat = loose;
    size = mix(1.5 + chance * 2.2, 3.1, smoothstep(0.75, 1.0, soft));
    color = own;
  } else {
    // Chosen: the list breaks up, turns into a whirl, and is drawn into the door.
    vec2 center = uList.xy + uList.zw * vec2(0.5, (uRow + 0.5) / uRows);
    vec2 from = home - center;
    float far = length(from);
    float late = far / 620.0 + chance * 0.14;
    float part = clamp((uGone - late) / 0.62, 0.0, 1.0);
    float pull = part * part * (3.0 - 2.0 * part);
    float burst = sin(min(part * 2.4, 1.0) * 3.1416);
    float turn = pull * pull * (6.4 + chance * 2.2) * (1.0 + 18.0 / (far + 24.0));
    float c = cos(turn), s = sin(turn);
    vec2 arm = mat2(c, s, -s, c) * (from * (1.0 + burst * (0.16 + other * 0.34)) * pow(1.0 - pull, 0.85));
    arm.y *= mix(1.0, 0.62, pull);
    at = mix(center, uDoor.xy, pull * pull) + arm;
    at += stream(at + chance * 50.0, uTime) * (burst * 16.0 + sin(part * 3.1416) * 20.0);
    seen = smoothstep(0.0, 0.03, part) * (1.0 - smoothstep(0.93, 1.0, part));
    heat = smoothstep(0.0, 0.3, part);
    size = mix(3.1, 1.4 + chance * 2.0, smoothstep(0.0, 0.25, part));
    float isOwn = step(abs(floor(aSpark.y * uRows) - uRow), 0.5);
    color = mix(mix(own, uChosen, 0.55 + 0.45 * isOwn), uChosen, pull);
    color = mix(color, vec3(1.0), 0.32 * step(0.86, other) * heat);
  }
  gl_Position = vec4(at.x / uRoom.x * 2.0 - 1.0, 1.0 - at.y / uRoom.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * uPixel;
  vColor = vec4(color, seen);
  vHot = heat;
}`;

export const swarmFragment = `#version 300 es
precision mediump float;
in vec4 vColor;
in float vHot;
out vec4 result;
void main() {
  if (vColor.a < 0.01) discard;
  vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
  // Square while it is a part of the list, round while it flies.
  float shape = mix(max(p.x, p.y), length(p), vHot);
  float a = smoothstep(1.0, mix(0.98, 0.55, vHot), shape) * vColor.a;
  result = vec4(vColor.rgb, 1.0) * a;
}`;
