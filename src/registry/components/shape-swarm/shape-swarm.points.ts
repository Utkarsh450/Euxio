const VERTEX = /* glsl */ `#version 300 es
in vec3 aPlace;
in vec3 aSpeed;
in float aLuck;
uniform mat3 uTurn;
uniform vec2 uFit;
uniform float uGrain;
uniform float uTime;
uniform vec3 uColors[3];
out vec3 vColor;
out float vLight;
void main() {
  vec3 place = uTurn * aPlace;
  float near = 3.4 / (3.4 - place.z);
  gl_Position = vec4(place.xy * near * uFit, 0, 1);
  float fast = length(aSpeed);
  float twinkle = 0.75 + 0.25 * sin(uTime * (1.0 + aLuck * 3.0) + aLuck * 60.0);
  gl_PointSize = uGrain * near * near * (0.6 + aLuck * aLuck * 1.5) * (1.0 + min(fast, 3.0) * 0.16);
  float part = clamp(aPlace.y * 0.42 + aPlace.x * 0.2 + 0.5 + (aLuck - 0.5) * 0.22, 0.0, 1.0);
  vColor = part < 0.5 ? mix(uColors[0], uColors[1], part * 2.0) : mix(uColors[1], uColors[2], part * 2.0 - 1.0);
  vColor = mix(vColor, vec3(1), min(fast * 0.13, 0.4));
  vLight = twinkle * smoothstep(-1.5, 1.1, place.z) * 0.72 + 0.08;
}`;

const FRAGMENT = /* glsl */ `#version 300 es
precision mediump float;
in vec3 vColor;
in float vLight;
uniform float uDark;
out vec4 result;
void main() {
  float far = length(gl_PointCoord - 0.5) * 2.0;
  float solid = smoothstep(1.0, 0.35, far);
  float light = solid * vLight;
  /* A grain is never brighter than it is solid, or Chrome shows nothing of it on some graphics cards. */
  float bright = max(vColor.r, max(vColor.g, vColor.b));
  light = mix(min(light * 1.5, 1.0), light, uDark);
  result = vec4(vColor * light, light * mix(1.0, bright, uDark));
}`;

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export interface Look {
  turn: Float32Array;
  fit: readonly [number, number];
  grain: number;
  time: number;
  colors: readonly number[];
  dark: boolean;
}

/** Draws grains as soft round points. Null when the graphics card cannot. */
export function createPoints(gl: WebGL2RenderingContext, lucks: Float32Array) {
  const program = link(gl);
  if (!program) return null;
  gl.useProgram(program);
  const place = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    turn: place('uTurn'),
    fit: place('uFit'),
    grain: place('uGrain'),
    time: place('uTime'),
    colors: place('uColors'),
    dark: place('uDark'),
  };
  const buffers: WebGLBuffer[] = [];
  const attribute = (name: string, size: number) => {
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    const at = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    return (data: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    };
  };
  const places = attribute('aPlace', 3);
  const speeds = attribute('aSpeed', 3);
  attribute('aLuck', 1)(lucks);
  gl.enable(gl.BLEND);

  return {
    draw(at: Float32Array, speed: Float32Array, look: Look) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // On a dark page light adds up. On a light one the grains cover each other.
      gl.blendFunc(gl.ONE, look.dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      places(at);
      speeds(speed);
      gl.uniformMatrix3fv(uniforms.turn, false, look.turn);
      gl.uniform2f(uniforms.fit, ...look.fit);
      gl.uniform1f(uniforms.grain, look.grain);
      gl.uniform1f(uniforms.time, look.time);
      gl.uniform3fv(uniforms.colors, look.colors);
      gl.uniform1f(uniforms.dark, Number(look.dark));
      gl.drawArrays(gl.POINTS, 0, lucks.length);
    },
    destroy() {
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
