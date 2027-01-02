/** Steps across a tile. Enough for it to bend smoothly. */
export const BENDS = 14;

export const tileVertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSpot;
layout(location=1) in vec4 aTile;
layout(location=2) in vec3 aOwn;
uniform mat3 uTurn;
uniform vec2 uView;
uniform float uBall, uBack, uPicked, uAway;
uniform vec2 uFrame;
out vec2 vSpot;
out vec3 vOut;
out float vFront;
out float vPeel;
flat out float vPicture;
flat out float vRound;
void main() {
  float peel = aOwn.y, rise = aOwn.z;
  vec2 s = aSpot * 2.0 - 1.0;
  float lat = aTile.y + s.y * aTile.w;
  float lon = aTile.x + s.x * aTile.z / max(0.2, cos(aTile.y));
  vec3 n = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
  vec3 out_ = uTurn * n;
  vec3 middle = uTurn * vec3(sin(aTile.x) * cos(aTile.y), sin(aTile.y), cos(aTile.x) * cos(aTile.y));
  // While one is in front, the planet moves back and the others sink a little.
  float ball = uBall * (1.0 - uAway * 0.16);
  vec3 on = out_ * ball * (1.0 + rise * 0.085);
  // It comes off at one corner first, curls, and lands flat in front of everything.
  float late = (s.x * 0.5 + 0.5) * 0.24 + (0.5 - s.y * 0.5) * 0.2;
  float part = clamp((peel - late * 0.8) / (1.0 - 0.36), 0.0, 1.0);
  part = part * part * part * (part * (part * 6.0 - 15.0) + 10.0);
  float curl = sin(part * 3.14159265);
  vec3 flat_ = vec3(s * uFrame, uBall * 1.06);
  vec3 at = mix(on, flat_, part);
  at += middle * curl * uBall * 0.2;
  at.z += curl * uBall * 0.3;
  float deep = uBall * 3.3 / (uBall * 3.3 - at.z);
  float deepFlat = 3.3 / (3.3 - 1.06);
  // Flat it has exactly the size of its frame.
  deep = mix(deep, deep / deepFlat, part);
  gl_Position = vec4(at.xy * deep / uView * 2.0, 0.5 - at.z / uBall * 0.2 - part * 0.15, 1.0);
  vSpot = aSpot;
  vOut = normalize(mix(out_, vec3(0, 0, 1), part) + vec3(curl * 0.5 * s.x, curl * 0.35, 0.0));
  vFront = mix(out_.z, 1.0, part);
  vPeel = part;
  vPicture = aOwn.x;
  vRound = mix(aTile.w, 0.34, part);
}`;
export const tileFragment = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 vSpot;
in vec3 vOut;
in float vFront;
in float vPeel;
flat in float vPicture;
flat in float vRound;
out vec4 result;
uniform sampler2DArray uPictures;
uniform float uBack, uAway, uSeen;
uniform vec3 uAir;
void main() {
  bool isBack = vFront < 0.0;
  if (isBack != (uBack > 0.5)) discard;
  vec2 s = abs(vSpot * 2.0 - 1.0);
  float soft = mix(0.17, 0.055, vPeel);
  vec2 q = s - 1.0 + soft;
  float edge = length(max(q, 0.0)) - soft;
  float pixel = fwidth(edge);
  float alpha = smoothstep(pixel, -pixel * 0.5, edge);
  if (alpha < 0.01) discard;
  // Seen through the planet, the far side shows the picture from behind.
  vec3 color = texture(uPictures, vec3(vSpot.x, 1.0 - vSpot.y, vPicture)).rgb;
  vec3 n = normalize(vOut);
  float day = dot(n, normalize(vec3(-0.45, 0.55, 0.85)));
  float light = mix(0.2, 1.12, smoothstep(-0.25, 0.9, day));
  light = mix(light, 1.0, smoothstep(0.7, 1.0, vPeel));
  color *= light;
  // At its rim the planet has air.
  float rim = pow(1.0 - abs(vFront), 2.6) * (1.0 - vPeel);
  color = mix(color, uAir, rim * 0.62);
  float shine = pow(max(0.0, dot(reflect(vec3(0, 0, -1), n), normalize(vec3(-0.5, 0.7, 0.8)))), 22.0);
  color += shine * 0.2 * (1.0 - smoothstep(0.8, 1.0, vPeel));
  float much = isBack ? 0.24 : 1.0;
  if (isBack) color = mix(color * 0.42, uAir * 0.5, 0.35);
  much *= mix(1.0 - uAway * 0.72, 1.0, smoothstep(0.0, 0.3, vPeel));
  result = vec4(color, 1.0) * alpha * much * uSeen;
}`;

/** The glow of its air, and its shade on what is behind it. */
export const airVertex = `#version 300 es
out vec2 vAt;
uniform vec2 uView;
uniform float uBall;
void main() {
  vAt = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 1.7;
  gl_Position = vec4(vAt * uBall / uView * 2.0, 0.9, 1.0);
}`;
export const airFragment = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 result;
uniform vec3 uAir;
uniform float uAway, uSeen;
void main() {
  // A little larger than the planet, because of how near it is.
  float far = length(vAt) / 1.05;
  float sun = 0.55 + 0.45 * dot(normalize(vAt + 1e-4), normalize(vec2(-0.5, 0.7)));
  float outside = exp(-max(far - 1.0, 0.0) * 9.5) * smoothstep(0.985, 1.005, far) * 0.62 * sun;
  float inside = smoothstep(1.0, 0.99, far);
  float body = inside * (0.5 + 0.35 * pow(far, 5.0));
  vec3 color = mix(uAir * 0.13, uAir * 0.62, pow(min(far, 1.0), 7.0) * sun);
  vec4 c = vec4(color, 1.0) * body + vec4(uAir, 1.0) * outside;
  result = c * (1.0 - uAway * 0.5) * uSeen;
}`;
