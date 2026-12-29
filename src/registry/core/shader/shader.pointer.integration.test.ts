import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createShaderPointer } from './shader.pointer';

let host: HTMLDivElement;
let events: AbortController;
const wake = vi.fn<() => void>();
const run = (pointer: ReturnType<typeof createShaderPointer>, seconds: number) => {
  let more = true;
  for (let time = 0; time < seconds; time += 1 / 60) more = pointer.step(1 / 60);
  return more;
};

beforeEach(() => {
  wake.mockClear();
  events = new AbortController();
  host = document.createElement('div');
  host.getBoundingClientRect = () => new DOMRect(0, 0, 400, 200);
  document.body.append(host);
});
afterEach(() => {
  events.abort();
  host.remove();
});

it('counts from the middle, in heights, and rests after the pointer left', () => {
  const pointer = createShaderPointer(host, wake, events.signal);
  expect(pointer.step(1 / 60)).toBe(false);
  fireEvent.pointerMove(host, { clientX: 300, clientY: 50 });
  expect(wake).toHaveBeenCalled();
  expect(pointer.now).toMatchObject({ x: 0.5, y: 0.25 });
  expect(run(pointer, 2)).toBe(true);
  expect(pointer.now.presence).toBeGreaterThan(0.99);
  fireEvent.pointerLeave(host);
  expect(run(pointer, 4)).toBe(false);
});

it('feels a tap and a hold, and lets go when a finger lifts', () => {
  const pointer = createShaderPointer(host, wake, events.signal);
  fireEvent.pointerDown(host, { clientX: 200, clientY: 100, button: 0 });
  expect(Array.from(pointer.taps.slice(0, 4))).toEqual([0, 0, 0, 1]);
  run(pointer, 1.5);
  expect(pointer.now.press).toBeGreaterThan(0.9);
  expect(pointer.now.rush).toBeGreaterThan(0.9);
  fireEvent.pointerUp(host, { pointerType: 'touch' });
  expect(run(pointer, 4)).toBe(false);
  expect(pointer.now.press).toBeLessThan(0.01);
});

it('leaves a trail only when asked, and hears nothing after the end', () => {
  const pointer = createShaderPointer(host, wake, events.signal);
  const move = (clientX: number) => fireEvent.pointerMove(host, { clientX, clientY: 100 });
  move(100);
  move(200);
  expect(pointer.taps[3]).toBe(0);
  pointer.setTrail(true);
  move(260);
  expect(pointer.taps[3]).toBeGreaterThan(0);
  events.abort();
  wake.mockClear();
  move(300);
  expect(wake).not.toHaveBeenCalled();
});
