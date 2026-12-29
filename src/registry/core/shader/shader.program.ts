/** What every fragment shader can read. `here()` is the place, with 0,0 in the middle and a height of 1. */
const HEAD = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uPixel;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPresence;
uniform vec3 uInk;
uniform vec3 uColors[3];
/* Zero to one while the pointer is held down, the seconds of that so far, and its speed. */
uniform float uPress;
uniform float uRush;
uniform vec2 uDrag;
/* Where people tapped: x, y, seconds since, strength. */
uniform vec4 uTaps[12];
uniform sampler2D uPicture;
uniform float uPictureShape;
out vec4 result;
vec2 here(vec2 pixel) { return (pixel - 0.5 * uSize) / uSize.y; }
/* Rings that spread from every tap. The pace is in heights a second. */
float rings(vec2 place, float pace, float width) {
  float sum = 0.0;
  for (int i = 0; i < 12; i++) {
    float left = 1.0 - uTaps[i].z / 3.0;
    if (left <= 0.0) continue;
    float off = (distance(place, uTaps[i].xy) - uTaps[i].z * pace) / width;
    sum += uTaps[i].w * exp(-off * off) * left * left;
  }
  return sum;
}
`;

/** One triangle that covers everything. It needs no data from the page. */
const VERTEX = /* glsl */ `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0, 1);
}`;

export interface ShaderProgram {
  number: (name: string, value: number) => void;
  pair: (name: string, x: number, y: number) => void;
  colors: (name: string, values: readonly number[]) => void;
  taps: (name: string, values: Float32Array) => void;
  draw: () => void;
}

/** Null when the graphics card cannot run it. */
export function createProgram(gl: WebGL2RenderingContext, fragment: string): ShaderProgram | null {
  const program = gl.createProgram();
  const parts = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, HEAD + fragment],
  ] as const;
  for (const [type, source] of parts) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    // The program keeps it for as long as it needs it.
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const places = new Map<string, WebGLUniformLocation | null>();
  const placeOf = (name: string) => {
    const known = places.get(name);
    if (known !== undefined) return known;
    const place = gl.getUniformLocation(program, name);
    places.set(name, place);
    return place;
  };
  return {
    number: (name, value) => gl.uniform1f(placeOf(name), value),
    pair: (name, x, y) => gl.uniform2f(placeOf(name), x, y),
    colors: (name, values) => gl.uniform3fv(placeOf(name), values),
    taps: (name, values) => gl.uniform4fv(placeOf(name), values),
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  };
}
