import { expect, it } from 'vitest';
import { addFlake, COLUMN, cornerDrop, createHeap } from './seasons.heap';
import { createGround, groundPixels, growGround } from './snow.ground';

it('follows a rounded corner', () => {
  expect(cornerDrop(0, 300, 20)).toBe(20);
  expect(cornerDrop(20, 300, 20)).toBe(0);
  expect(cornerDrop(150, 300, 20)).toBe(0);
  expect(cornerDrop(300, 300, 20)).toBe(20);
});

it('starts thin at both ends, uneven in between and without steps', () => {
  const { heights } = createHeap(560, 28, Math.random);
  expect(heights).toHaveLength(560 / COLUMN);
  expect(heights[0]).toBe(0);
  expect(heights.at(-1)).toBe(0);
  const middle = heights.slice(60, 220);
  expect(Math.max(...middle) - Math.min(...middle)).toBeGreaterThan(2);
  heights.forEach((height, column) => {
    expect(Math.abs(height - (heights[column - 1] ?? height))).toBeLessThan(1.5);
  });
});

it('grows where a flake lands, but never past its limit', () => {
  const heap = createHeap(400, 10, Math.random);
  const before = heap.heights[100] ?? 0;
  addFlake(heap, 100, 3);
  expect(heap.heights[100]).toBeGreaterThan(before);
  for (let flake = 0; flake < 5000; flake++) addFlake(heap, flake % heap.heights.length, 5);
  heap.heights.forEach((height, column) => {
    expect(height).toBeLessThanOrEqual((heap.limits[column] ?? 0) + 0.001);
  });
});

it('covers the whole ground with solid blocks, below the text in the footer', () => {
  const ground = createGround(1281, Math.random);
  for (let flake = 0; flake < 2000; flake += 1) growGround(ground, flake % ground.heights.length);
  const rows = 24;
  const columns = ground.heights.length;
  expect(columns * 3).toBeGreaterThanOrEqual(1281);
  const pixels = groundPixels(ground, rows, 'dark');
  const alphas = pixels.filter((_, at) => at % 4 === 3);
  expect(new Set(alphas)).toEqual(new Set([0, 255]));
  expect(alphas.slice(-columns).every((alpha) => alpha === 255)).toBe(true);
  expect(Math.max(...ground.heights)).toBeLessThan(18);
});
