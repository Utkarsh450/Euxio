/** One large triangle that covers the whole canvas. `vAt` is 0 at the lower left and 1 at the upper right. */
export const pageVertex = `#version 300 es
precision highp float;
out vec2 vAt;
void main() {
  vAt = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
  gl_Position = vec4(vAt * 2.0 - 1.0, 0.0, 1.0);
}`;
