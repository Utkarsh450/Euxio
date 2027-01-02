import { expect, it, vi } from 'vitest';
import { linkProgram } from './link-program';

function fake(isGood: boolean) {
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    LINK_STATUS: 3,
    createProgram: () => ({}),
    createShader: () => ({}),
    shaderSource: () => undefined,
    compileShader: () => undefined,
    attachShader: () => undefined,
    deleteShader: () => undefined,
    linkProgram: () => undefined,
    getProgramParameter: () => isGood,
    getUniformLocation: vi.fn<(program: unknown, name: string) => string>((_, name) => name),
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Only what is used is here.
  return { gl: gl as unknown as WebGL2RenderingContext, looks: gl.getUniformLocation };
}

it('looks each place up once', () => {
  const { gl, looks } = fake(true);
  const made = linkProgram(gl, '', '');
  expect(made?.at('uTime')).toBe('uTime');
  made?.at('uTime');
  expect(looks).toHaveBeenCalledOnce();
});

it('says so when the browser cannot', () => {
  expect(linkProgram(fake(false).gl, '', '')).toBeNull();
});
