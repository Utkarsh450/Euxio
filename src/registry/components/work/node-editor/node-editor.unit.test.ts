import { describe, expect, it } from 'vitest';
import { along, curveOf, floatAt, floatTo, onBoard, sagOf, spotOf } from './node-editor.motion';
import {
  canLink,
  connect,
  fitView,
  inputNear,
  newCard,
  portSpot,
  WIDTH,
  without,
  zoomAt,
} from './node-editor.graph';
import type { EditorLink, EditorNode } from './node-editor.types';

const port = (id: string) => ({ id, label: id });
const nodes: readonly EditorNode[] = ['a', 'b', 'c'].map((id, index) => ({
  id,
  title: id,
  x: index * 300,
  y: 0,
  inputs: [port('in')],
  outputs: [port('out')],
}));
const wire = (from: string, to: string) => ({ from, fromPort: 'out', to, toPort: 'in' });
const ab: EditorLink = { id: 'ab', ...wire('a', 'b') };
const bc: EditorLink = { id: 'bc', ...wire('b', 'c') };

describe('wires', () => {
  it('never go round in a circle', () => {
    expect(canLink('a', 'a', [])).toBe(false);
    expect(canLink('c', 'a', [ab, bc])).toBe(false);
    expect(canLink('a', 'c', [ab, bc])).toBe(true);
    expect(connect([ab, bc], wire('c', 'a'))).toEqual([ab, bc]);
  });

  it('take the place of the one that was in the input', () => {
    const next = connect([bc], wire('a', 'c'));
    expect(next).toHaveLength(1);
    expect(next[0]).toMatchObject(wire('a', 'c'));
    const same = [ab];
    expect(connect(same, wire('a', 'b'))).toBe(same);
  });

  it('go together with their card', () => {
    expect(without('b', [ab, bc])).toEqual([]);
    expect(without('c', [ab, bc])).toEqual([ab]);
  });

  it('find the closest input they may use, within reach', () => {
    const [, b] = nodes;
    const spot = b ? portSpot(b, 'inputs', 'in') : { x: 0, y: 0 };
    expect(inputNear(nodes, [], 'a', { x: spot.x + 8, y: spot.y }, 30)).toEqual({
      node: 'b',
      port: 'in',
    });
    expect(inputNear(nodes, [], 'a', { x: spot.x + 60, y: spot.y }, 30)).toBeNull();
    expect(inputNear(nodes, [ab], 'b', { x: 0, y: spot.y }, 30)).toBeNull();
  });
});

describe('the view', () => {
  it('shows all cards, in the middle', () => {
    const { x, zoom } = fitView(nodes, { width: 500, height: 400 });
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + (600 + WIDTH) * zoom).toBeLessThanOrEqual(500);
    expect(fitView(nodes, { width: 5000, height: 4000 }).zoom).toBe(1);
  });

  it('keeps the spot under the pointer when it zooms', () => {
    const before = { x: 20, y: 10, zoom: 1 };
    const after = zoomAt(before, 1.5, { x: 220, y: 110 });
    expect((220 - after.x) / after.zoom).toBeCloseTo(200);
    expect(zoomAt(before, 99, { x: 0, y: 0 }).zoom).toBe(2);
  });
});

describe('what moves', () => {
  it('comes to rest exactly in its place', () => {
    const card = floatAt({ x: 0, y: 0 });
    let frames = 0;
    while (floatTo(card, { x: 300, y: 80 }, 1 / 60, onBoard) && frames < 300) frames += 1;
    expect(spotOf(card)).toEqual({ x: 300, y: 80 });
    expect(frames).toBeLessThan(120);
  });

  it('hangs less the tighter it is, and goes from end to end', () => {
    const from = { x: 0, y: 0 };
    const far = { x: 600, y: 0 };
    expect(sagOf(from, { x: 80, y: 0 })).toBeGreaterThan(sagOf(from, far));
    const curve = curveOf(from, far, { x: 0, y: 20 });
    expect(along(curve, 0)).toEqual(from);
    expect(along(curve, 1)).toEqual(far);
    expect(along(curve, 0.5).y).toBeGreaterThan(5);
  });
});

it('adds a card where the wire ends, with a name of its own', () => {
  const kind = { title: 'Wait a day', inputs: [port('in')] };
  const card = newCard(kind, nodes, { x: 500, y: 200 }, true);
  expect(portSpot(card, 'inputs', 'in')).toEqual({ x: 500, y: 200 });
  const taken = { ...card, id: 'wait-a-day-5' };
  expect(newCard(kind, [...nodes, taken], { x: 0, y: 0 }, false).id).not.toBe(taken.id);
});
