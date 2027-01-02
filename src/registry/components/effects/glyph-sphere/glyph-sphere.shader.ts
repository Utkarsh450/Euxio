export const RIPPLES = 5;
/** Letters in one row of the picture they are all on. */
export const ROW = 8;

/** Each character finds its place on the ball or in the word. All of it follows from a few numbers. */
export const glyphVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 aBall;
layout(location=1) in vec2 aWord;
layout(location=2) in vec3 aChance;
uniform vec2 uView;
uniform mat3 uTurn;
uniform float uTime, uWord, uBall, uPixel, uCount, uSize, uSmall, uBack, uBreath;
uniform vec4 uRipples[${RIPPLES}];
uniform vec4 uPointer;
uniform vec3 uInk, uColor;
out vec3 vColor;
out float vSeen;
flat out vec2 vCell;
flat out vec2 vLean;
void main() {
  vec3 at = uTurn * aBall;
  // Waves run around the ball from where it was touched.
  float wave = 0.0, lit = 0.0, turned = 0.0;
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uRipples[i].w;
    if (age > 2.4) continue;
    float far = acos(clamp(dot(aBall, uRipples[i].xyz), -1.0, 1.0));
    float front = age * 2.5;
    float one = exp(-pow((far - front) * 4.6, 2.0)) * exp(-age * 1.25);
    wave += one * 0.2;
    lit += one;
    turned += step(far, front);
  }
  // Under the pointer they stand up, grow, and keep changing.
  float near_ = pow(max(0.0, dot(at, uPointer.xyz)), 26.0) * uPointer.w;
  float breath = sin(uTime * 0.9 + aBall.y * 3.0 + aBall.x * 2.0) * 0.016 * uBreath;
  float away = 1.0 + wave + near_ * 0.17 + breath;

  // The word: everybody leaves at another moment, and flies around the middle to get there.
  float late = aChance.x * 0.34 + (aBall.y * 0.5 + 0.5) * 0.16;
  float part = clamp((uWord - late) / 0.5, 0.0, 1.0);
  part = part * part * part * (part * (part * 6.0 - 15.0) + 10.0);
  float between = sin(part * 3.14159265);
  vec3 ball = at * uBall * away;
  float swirl = between * (1.5 + aChance.y * 1.4);
  float c = cos(swirl), s = sin(swirl);
  vec3 word = vec3(aWord + (aChance.yz - 0.5) * 1.2, 0.0);
  vec3 spot = mix(ball, word, part);
  spot.xz = mat2(c, s, -s, c) * spot.xz;
  spot *= 1.0 + between * (0.14 + aChance.z * 0.5);

  float eye = uBall * 3.1;
  float deep = eye / (eye - spot.z);
  gl_Position = vec4(spot.xy * deep / uView * 2.0, 0.0, 1.0);

  // Front or back of the ball. The word has only a front.
  float front = at.z * (1.0 - part) + part;
  bool isBack = front < 0.0;
  if (isBack != (uBack > 0.5)) { gl_Position = vec4(9.0); gl_PointSize = 0.0; return; }
  float show = smoothstep(-1.0, 1.0, front);
  float size = mix(uSize * (0.62 + show * 0.55) * (1.0 + near_ * 0.95 + lit * 0.5), uSmall, part);
  gl_PointSize = max(2.0, size * deep * uPixel);

  // Another letter now and then, and at once where a wave has passed.
  float pace = 0.16 + aChance.z * 0.5 + near_ * 9.0;
  float pick = floor(aChance.x * uCount + floor(uTime * pace + aChance.y * 7.0) * 7.0 + turned * 11.0 + step(0.02, part) * floor(uTime * 9.0) * step(part, 0.98) * 3.0);
  pick = mod(pick, uCount);
  vCell = vec2(mod(pick, ${ROW}.0), floor(pick / ${ROW}.0));
  // They lie on the ball, so near the edge they are seen from the side.
  vLean = mix(at.xy, vec2(0.0), part);

  float spark = step(0.975, fract(aChance.y * 17.0 + floor(uTime * 0.5 + aChance.x * 3.0) * 0.37));
  float glow = clamp(near_ * 1.5 + lit * 1.1 + between * 0.75 + part * 0.94 + spark * 0.85, 0.0, 1.0);
  vColor = mix(uInk, mix(uColor, vec3(1.0), part * 0.12 * step(1.5, dot(uInk, vec3(1.0)))), glow);
  vSeen = mix(mix(0.07, 0.86, show * show), 1.0, max(part, glow * step(0.0, front)));
  vSeen *= 0.66 + 0.34 * aChance.z + 0.34 * glow;
}`;

export const glyphFragment = `#version 300 es
precision highp float;
in vec3 vColor;
in float vSeen;
flat in vec2 vCell;
flat in vec2 vLean;
out vec4 result;
uniform sampler2D uLetters;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  // Squeezed along the way it leans.
  float far = length(vLean);
  if (far > 0.02) {
    vec2 way = vec2(vLean.x, -vLean.y) / far;
    float along = dot(p, way);
    p += way * along * (1.0 / max(0.3, sqrt(max(0.0, 1.0 - far * far))) - 1.0);
  }
  if (abs(p.x) > 0.5 || abs(p.y) > 0.5) discard;
  float ink = texture(uLetters, (vCell + p + 0.5) / ${ROW}.0).a;
  float a = min(1.0, ink * 1.12) * min(1.0, vSeen);
  if (a < 0.01) discard;
  result = vec4(vColor * a, a);
}`;

/** A soft ball of light behind the letters gives them something to lie on. */
export const haloVertex = `#version 300 es
out vec2 vAt;
uniform vec2 uView;
uniform float uBall;
void main() {
  vAt = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  gl_Position = vec4(vAt * uBall * 1.5 / uView * 2.0, 0.0, 1.0);
}`;
export const haloFragment = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 result;
uniform vec3 uColor;
uniform vec3 uSpot;
uniform float uMuch;
void main() {
  float far = length(vAt) * 1.5;
  float rim = exp(-pow((far - 1.0) * 5.4, 2.0)) * 0.1;
  float lit = exp(-dot(vAt * 1.5 - uSpot.xy, vAt * 1.5 - uSpot.xy) * 3.4) * 0.17 * uSpot.z * smoothstep(1.12, 0.9, far);
  float a = (rim + exp(-far * far * 1.3) * 0.055 + lit) * uMuch;
  result = vec4(uColor * a, a);
}`;
