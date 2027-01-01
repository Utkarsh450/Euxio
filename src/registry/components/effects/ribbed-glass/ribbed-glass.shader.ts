/** A pane of glass made of round ribs, pushed over a picture. */
export const ribbedGlassShader = /* glsl */ `
uniform float uRibs;
uniform float uBend;
uniform float uEdge;
vec3 look(vec2 seen) {
  float shape = uSize.x / uSize.y;
  vec2 spot = uPictureShape > shape
    ? vec2(seen.x / uPictureShape, seen.y)
    : vec2(seen.x / shape, seen.y * uPictureShape / shape);
  return texture(uPicture, spot + 0.5).rgb;
}
void main() {
  if (uPictureShape == 0.0) {
    result = vec4(0);
    return;
  }
  vec2 place = here(gl_FragCoord.xy);
  float wide = uSize.x / uSize.y;
  /* Without a pointer the pane rests, and breathes a little. */
  float rest = (uEdge - 0.5) * wide + 0.012 * sin(uTime * 0.7);
  float edge = mix(rest, uPointer.x, uPresence);
  float pixel = 1.0 / uSize.y;
  float cover = smoothstep(-pixel, pixel, place.x - edge);

  /* A tap sends a shiver through the ribs. Holding makes them wider. */
  float shiver = rings(place, 0.8, 0.12);
  float rib = wide / max(2.0, uRibs * (1.0 - 0.45 * uPress * uPresence));
  float along = (place.x - edge) / rib;
  float part = fract(along) - 0.5;
  /* Half a cylinder: flat in its middle, steep where two of them meet. */
  float steep = part * 2.0;
  float slope = steep / sqrt(1.02 - steep * steep * 0.94);
  float bent = -slope * rib * 0.62 * uBend * (1.0 + shiver * 1.6);
  vec2 lift = vec2(0.0, shiver * 0.03 * sin(place.x * 40.0));
  float split = 0.05 * bent;
  vec3 through = vec3(
    look(place + vec2(bent + split, 0.0) + lift).r,
    look(place + vec2(bent, 0.0) + lift).g,
    look(place + vec2(bent - split, 0.0) + lift).b
  );
  /* Light from the upper left lies on one flank of every rib, shade on the other. */
  float gleam = exp(-pow((part + 0.3) * 11.0, 2.0)) * (0.2 + 0.12 * place.y);
  through *= 1.0 - 0.34 * smoothstep(0.55, 1.0, abs(steep));
  through += gleam + shiver * 0.14;

  vec3 clear = look(place);
  /* The pane is thick, so it keeps some light from what lies before it. */
  float near1 = clamp((edge - place.x) / 0.06, 0.0, 1.0);
  clear *= 1.0 - 0.3 * (1.0 - near1) * (1.0 - near1);
  vec3 color = mix(clear, through, cover);
  float rim = exp(-pow((place.x - edge) / (1.6 * pixel * uPixel), 2.0));
  color = mix(color, vec3(1.0), 0.75 * rim);
  result = vec4(clamp(color, 0.0, 1.0), 1);
}
`;
