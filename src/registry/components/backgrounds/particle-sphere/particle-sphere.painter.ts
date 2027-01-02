import type { Rgb } from '@/registry/core/canvas';
import { linkProgram } from '@/registry/core/webgl';
import type { Vector } from './particle-sphere.hand';
import { grainFragment, grainVertex, moveFragment, moveVertex } from './particle-sphere.shader';

/** Place, a number of its own, and speed. */
const GRAIN = 7;
export interface SphereView {
  width: number;
  height: number;
  time: number;
  seconds: number;
  turn: readonly number[];
  touch: readonly [...Vector, much: number];
  drag: Vector;
  hit: readonly [...Vector, age: number];
  hold: number;
  burst: number;
  seen: number;
  swell: number;
  force: number;
  grain: number;
  colors: readonly [top: Rgb, bottom: Rgb, flying: Rgb, ink: Rgb];
}

/** The graphics card keeps the grains and moves them: twice as many buffers, read from one, write to the other. */
export function createSpherePainter(gl: WebGL2RenderingContext, still: boolean) {
  const move = linkProgram(gl, moveVertex, moveFragment, ['vPlace', 'vSpeed']);
  const grains = linkProgram(gl, grainVertex, grainFragment);
  if (!move || !grains) return null;
  const sides = [0, 1].map(() => {
    const buffer = gl.createBuffer();
    const body = gl.createVertexArray();
    gl.bindVertexArray(body);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [place, size, from] of [
      [0, 4, 0],
      [1, 3, 16],
    ] as const) {
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, GRAIN * 4, from);
    }
    gl.bindVertexArray(null);
    return { buffer, body };
  });
  const writing = gl.createTransformFeedback();
  let now = 0;
  let count = 0;

  return {
    /** They begin far out, and come together. */
    fill(wanted: number) {
      if (wanted === count) return;
      count = wanted;
      const data = new Float32Array(count * GRAIN);
      for (let i = 0; i < count; i += 1) {
        const y = 1 - ((i + 0.5) / count) * 2;
        const around = i * 2.399_963_23 + 0.9;
        const far = (1.5 + Math.random() * 1.1) * Math.sqrt(1 - y * y);
        data.set(
          [Math.cos(around) * far, y * 1.7, Math.sin(around) * far, Math.random()],
          i * GRAIN,
        );
      }
      for (const { buffer } of sides) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_COPY);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
    paint(view: SphereView) {
      const [from, to] = [sides[now], sides[1 - now]];
      if (!from || !to || count === 0) return;
      const { at } = move;
      gl.useProgram(move.program);
      gl.uniform1f(at('uCount'), count);
      gl.uniform1f(at('uTime'), view.time);
      gl.uniform1f(at('uStep'), view.seconds);
      gl.uniform1f(at('uSwell'), view.swell);
      gl.uniform1f(at('uForce'), view.force);
      gl.uniform1f(at('uHold'), view.hold);
      gl.uniform1f(at('uBurst'), view.burst);
      gl.uniform1f(at('uStill'), still ? 1 : 0);
      gl.uniform4f(at('uTouch'), ...view.touch);
      gl.uniform4f(at('uHit'), ...view.hit);
      gl.uniform3f(at('uDrag'), ...view.drag);
      gl.bindVertexArray(from.body);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, writing);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, to.buffer);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.endTransformFeedback();
      gl.disable(gl.RASTERIZER_DISCARD);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
      now = 1 - now;

      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(grains.program);
      const on = grains.at;
      gl.uniformMatrix3fv(on('uTurn'), false, view.turn);
      gl.uniform2f(on('uView'), view.width, view.height);
      gl.uniform1f(on('uScale'), scaleFor(view.width, view.height));
      gl.uniform1f(on('uGrain'), view.grain);
      gl.uniform1f(on('uPixel'), gl.drawingBufferWidth / view.width);
      gl.uniform1f(on('uSeen'), view.seen);
      for (const [i, name] of ['uTop', 'uBottom', 'uFlying', 'uInk'].entries())
        gl.uniform3f(on(name), ...(view.colors[i] ?? view.colors[0]));
      gl.bindVertexArray(to.body);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.bindVertexArray(null);
    },
  };
}
/** Half of the ball in pixels. It leaves room for what flies. */
export const scaleFor = (width: number, height: number) => Math.min(width * 0.37, height * 0.34);
