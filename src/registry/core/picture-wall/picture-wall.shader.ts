/** One cube for each cell. It brings its own side, turned the right way for where it rolls. */
export const cubeVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 aCorner;
layout(location=1) in vec3 aOut;
layout(location=2) in vec2 aFace;
layout(location=3) in vec4 aCell;
layout(location=4) in vec3 aRoll;
uniform vec2 uGrid, uView, uRoom;
uniform float uSide, uThin;
uniform vec3 uPointer;
out vec3 vOut;
out vec3 vAt;
out vec2 vFace;
out vec2 vSpot;
flat out float vPicture;
flat out float vKind;
mat3 about(vec3 axis, float a) {
  float c = cos(a), s = sin(a), d = 1.0 - c;
  return mat3(c + axis.x * axis.x * d, axis.x * axis.y * d + axis.z * s, axis.x * axis.z * d - axis.y * s,
              axis.x * axis.y * d - axis.z * s, c + axis.y * axis.y * d, axis.y * axis.z * d + axis.x * s,
              axis.x * axis.z * d + axis.y * s, axis.y * axis.z * d - axis.x * s, c + axis.z * axis.z * d);
}
void main() {
  float way = aRoll.x, part = aRoll.y;
  vec3 axis = way < 0.5 ? vec3(0, 1, 0) : way < 1.5 ? vec3(0, -1, 0) : way < 2.5 ? vec3(-1, 0, 0) : vec3(1, 0, 0);
  // A cube rolls onto its next side, a tile turns over.
  bool isTile = uThin < 0.5;
  float whole = isTile ? 3.14159265 : 1.5707963;
  float angle = part * whole;
  mat3 turn = about(axis, angle);
  float half_ = 0.5;
  // A cube that rolls needs more room than one that lies still: it steps back and shrinks.
  float corner = abs(sin(part * 3.14159265));
  float size = isTile ? 0.95 : 0.985 - corner * 0.2;
  vec2 middle = aCell.xy + 0.5 - uGrid * 0.5;
  vec2 to = (middle - uPointer.xy);
  float dome = exp(-dot(to, to) / 7.5) * uPointer.z;
  vec3 slope = normalize(vec3(to * dome * 0.34, 1.0));
  vec3 p = turn * (aCorner * vec3(1.0, 1.0, uThin) * half_ * size);
  vec3 n = turn * aOut;
  // The hill under the pointer tips its cubes outward.
  vec3 tip = cross(vec3(0, 0, 1), slope);
  float lean = length(tip);
  if (lean > 0.001) { mat3 m = about(tip / lean, asin(min(lean, 0.9))); p = m * p; n = m * n; }
  float rises = isTile ? corner * 0.5 + dome * 1.5 : -0.5 - corner * 0.55 + dome * 0.95;
  vec3 at = vec3(middle, rises) + p;
  at.y = -at.y;
  n.y = -n.y;
  vAt = at;
  vOut = n;
  vFace = aFace;
  float deep = 15.0 / (15.0 - at.z);
  gl_Position = vec4(at.xy * uSide * deep / uView * 2.0, 0.5 - at.z * 0.05, 1.0);
  // Which face is this: the one that was in front, the one that comes, or one of the others?
  vec3 comes = transpose(about(axis, whole)) * vec3(0, 0, 1);
  bool isFront = aOut.z > 0.5;
  bool isNext = dot(aOut, comes) > 0.5;
  vKind = isFront ? 0.0 : isNext ? 1.0 : 2.0;
  vPicture = isFront ? aCell.z : aCell.w;
  // The picture on a side is written so that it is upright once that side is in front.
  vec3 flat_ = isNext ? about(axis, whole) * aCorner : aCorner;
  vSpot = (aCell.xy + flat_.xy * 0.5 + 0.5) / uGrid;
}`;
export const cubeFragment = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vOut;
in vec3 vAt;
in vec2 vFace;
in vec2 vSpot;
flat in float vPicture;
flat in float vKind;
out vec4 result;
uniform sampler2DArray uPictures;
uniform vec2 uGrid;
uniform float uSide, uPixel, uThin;
void main() {
  // Round corners, as on real blocks.
  float round_ = uThin < 0.5 ? 0.07 : 0.14;
  vec2 q = abs(vFace) - 1.0 + round_;
  float corner = length(max(q, 0.0)) - round_;
  // The narrow sides of a tile have no corners to round.
  if (uThin < 0.5 && vKind > 1.5) corner = -1.0;
  float pixel = 2.0 / (uSide * uPixel);
  float alpha = smoothstep(pixel, -pixel * 0.4, corner);
  vec3 n = normalize(vOut);
  // Its edges are ground off, and catch the light.
  float bevel = smoothstep(0.13, 0.0, 1.0 - max(abs(vFace.x), abs(vFace.y)));
  vec3 eye = normalize(vec3(0.0, 0.0, 15.0) - vAt);
  vec3 sun = normalize(vec3(-0.5, 0.75, 0.95));
  vec3 color = vKind < 1.5 ? texture(uPictures, vec3(vSpot, vPicture)).rgb : vec3(0.085, 0.085, 0.095);
  float day = max(0.0, dot(n, sun));
  // Lying still it has to look like the picture, and nothing else.
  float flat_ = dot(vec3(0, 0, 1), sun);
  float light = mix(0.24, 1.0, smoothstep(0.0, flat_, day)) + max(0.0, day - flat_) * 0.9;
  vec3 half_ = normalize(sun + eye);
  float shine = pow(max(0.0, dot(n, half_)), 42.0);
  float rest = pow(max(0.0, dot(vec3(0, 0, 1), normalize(sun + vec3(0, 0, 1)))), 42.0);
  vec3 mirror = reflect(-eye, n);
  float lamp = smoothstep(0.22, 0.0, abs(mirror.x * 0.8 + mirror.y * 0.55 - 0.42)) * smoothstep(0.995, 0.9, n.z);
  color *= light;
  color += max(0.0, shine - rest) * 0.45 + lamp * 0.3;
  float edge = dot(normalize(vec3(vFace * vec2(1.0, -1.0), 0.6)), sun);
  color *= 1.0 + bevel * (edge > 0.0 ? edge * 0.26 : edge * 0.52);
  // Deep between the others it is dark.
  color *= mix(0.3, 1.0, smoothstep(-1.15, -0.1, vAt.z));
  if (alpha < 0.01) discard;
  result = vec4(color, 1.0) * alpha;
}`;
