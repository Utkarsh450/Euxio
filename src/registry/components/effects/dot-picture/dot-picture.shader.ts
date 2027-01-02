/** Each cell asks how close the lens is. The closer, the finer it is divided, until it is the picture. */
export const dotFragment = `#version 300 es
precision highp float;
in vec2 vAt;
out vec4 result;
uniform sampler2D uPicture, uLetters;
uniform vec2 uView, uCover, uSheet;
uniform vec4 uLens;
uniform vec3 uInk, uPress;
uniform float uTime, uPixel, uSize, uLook, uHasInk, uSeen, uOpen;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer(vec2 a) { return bayer2(a * 0.5) * 0.25 + bayer2(a); }
float lightOf(vec3 c) { return dot(c, vec3(0.3, 0.58, 0.12)); }
vec2 inPicture(vec2 p) { return (p / uView - 0.5) * uCover + 0.5; }
float lensAt(vec2 p) {
  float far = length(p - uLens.xy);
  float lens = smoothstep(uLens.w, uLens.w * 0.22, far) * uLens.z;
  // A press opens the whole picture, from where it was pressed.
  float reach = length(uView) * 1.25;
  float open = smoothstep(0.0, 1.0, (uOpen * (reach + 190.0) - length(p - uPress.xy)) / 190.0);
  return max(lens, open);
}
void main() {
  vec2 p = vec2(vAt.x, 1.0 - vAt.y) * uView;
  float size = uSize;
  vec2 cell = floor(p / size);
  float level = 0.0;
  for (int i = 0; i < 3; i++) {
    vec2 middle = (cell + 0.5) * size;
    float wants = lensAt(middle) * 4.4 + (hash(cell + float(i) * 7.0) - 0.5) * 0.7;
    if (wants < float(i) + 1.0 || size < 2.4) break;
    size *= 0.5;
    cell = floor(p / size);
    level += 1.0;
  }
  vec2 middle = (cell + 0.5) * size;
  float real = smoothstep(0.74, 0.96, lensAt(p));
  vec2 spot = inPicture(middle);
  float lod = log2(max(1.0, size * uCover.x / uView.x * uSheet.x));
  vec3 color = textureLod(uPicture, spot, lod).rgb;
  float light = lightOf(color);
  // Light runs over the print, as over water, so that it never stands quite still.
  float swell = sin(middle.x * 0.012 + middle.y * 0.019 - uTime * 1.3) * sin(middle.y * 0.011 - middle.x * 0.006 + uTime * 0.7);
  light = clamp(light * (1.0 + swell * 0.16), 0.0, 1.0);
  // It is printed from the middle outward.
  float comes = smoothstep(0.0, 0.3, uSeen * 1.75 - length(middle / uView - 0.5) * 1.6 - hash(cell) * 0.16);
  float much = pow(smoothstep(0.02, 0.93, light), 0.72) * comes;
  vec2 inside = (p - middle) / size;
  float soft = 0.75 / (size * uPixel);
  float cover;
  if (uLook < 0.5) {
    float radius = mix(0.1, 0.5, much) * step(0.015, much);
    cover = smoothstep(soft, -soft, length(inside) - radius);
  } else if (uLook < 1.5) {
    float sign_ = floor(clamp(much * 1.08, 0.0, 0.999) * 12.0);
    vec2 at = vec2((inside.x + 0.5 + sign_) / 12.0, inside.y + 0.5);
    cover = textureLod(uLetters, at, log2(max(1.0, 64.0 / (size * uPixel)))).r * comes;
  } else {
    vec2 box = abs(inside);
    float square = smoothstep(soft, -soft, max(box.x, box.y) - 0.44);
    cover = square * step(bayer(cell) * 0.92 + 0.04, much * 1.05);
  }
  float peak = max(color.r, max(color.g, color.b));
  vec3 pure = color / max(peak, 0.02);
  pure = mix(vec3(lightOf(pure)), pure, 1.25);
  vec3 ink = clamp(pure, 0.0, 1.0) * mix(0.55, 1.0, much);
  ink = mix(ink, uInk * mix(0.7, 1.0, much), uHasInk);
  vec3 paper = vec3(0.035, 0.036, 0.042);
  vec3 print = mix(paper, ink, cover);
  vec3 photo = textureLod(uPicture, inPicture(p), 0.0).rgb;
  result = vec4(mix(print, photo, real), 1.0);
}`;
