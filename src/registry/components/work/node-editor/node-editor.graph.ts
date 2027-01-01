import type { EditorKind, EditorLink, EditorNode } from './node-editor.types';

/** In pixels. Cards have a known size, so nothing has to be measured. */
export const WIDTH = 196;
export const HEAD = 56;
export const ROW = 28;
export const FOOT = 8;
export const LEAST_ZOOM = 0.25;
export const MOST_ZOOM = 2;

export interface Spot {
  x: number;
  y: number;
}
export interface View extends Spot {
  zoom: number;
}
export type Side = 'inputs' | 'outputs';

export const heightOf = ({ inputs = [], outputs = [] }: EditorNode) => {
  const rows = Math.max(inputs.length, outputs.length);
  return HEAD + (rows > 0 ? rows * ROW + FOOT : 0);
};

/** Where a wire meets a card. */
export function portSpot(node: EditorNode, side: Side, port: string): Spot {
  const row = Math.max(
    0,
    (node[side] ?? []).findIndex(({ id }) => id === port),
  );
  return {
    x: node.x + (side === 'inputs' ? 0 : WIDTH),
    y: node.y + HEAD + row * ROW + ROW / 2,
  };
}

/** Whether you can come from one card to another along the links. */
function leadsTo(from: string, to: string, links: readonly EditorLink[]): boolean {
  const seen = new Set<string>();
  const open = [from];
  for (let at = open.pop(); at !== undefined; at = open.pop()) {
    if (at === to) return true;
    if (seen.has(at)) continue;
    seen.add(at);
    for (const link of links) if (link.from === at) open.push(link.to);
  }
  return false;
}

/** A card never feeds itself, not even through others. */
export const canLink = (from: string, to: string, links: readonly EditorLink[]) =>
  from !== to && !leadsTo(to, from, links);

/** Adds a wire. An input takes one, so a new wire takes the place of the old one. */
export function connect(
  links: readonly EditorLink[],
  link: Omit<EditorLink, 'id'>,
): readonly EditorLink[] {
  const same = links.find(
    (one) =>
      one.from === link.from &&
      one.fromPort === link.fromPort &&
      one.to === link.to &&
      one.toPort === link.toPort,
  );
  if (same) return links;
  const others = links.filter((one) => one.to !== link.to || one.toPort !== link.toPort);
  if (!canLink(link.from, link.to, others)) return links;
  return [...others, { ...link, id: `${link.from}.${link.fromPort}-${link.to}.${link.toPort}` }];
}

/** Takes a card away together with its wires. */
export const without = (id: string, links: readonly EditorLink[]) =>
  links.filter(({ from, to }) => from !== id && to !== id);

/** All cards in sight, never larger than life. */
export function fitView(
  nodes: readonly EditorNode[],
  room: { width: number; height: number },
): View {
  if (nodes.length === 0) return { x: 0, y: 0, zoom: 1 };
  const left = Math.min(...nodes.map(({ x }) => x));
  const top = Math.min(...nodes.map(({ y }) => y));
  const width = Math.max(...nodes.map(({ x }) => x + WIDTH)) - left;
  const height = Math.max(...nodes.map((node) => node.y + heightOf(node))) - top;
  const edge = Math.min(40, room.width * 0.05);
  const zoom = Math.max(
    LEAST_ZOOM,
    Math.min(1, (room.width - edge * 2) / width, (room.height - edge * 2) / height),
  );
  return {
    x: (room.width - width * zoom) / 2 - left * zoom,
    y: (room.height - height * zoom) / 2 - top * zoom,
    zoom,
  };
}

/** Zooms, and keeps the spot under the pointer where it is. */
export function zoomAt(view: View, by: number, spot: Spot): View {
  const zoom = Math.max(LEAST_ZOOM, Math.min(MOST_ZOOM, view.zoom * by));
  const part = zoom / view.zoom;
  return { zoom, x: spot.x - (spot.x - view.x) * part, y: spot.y - (spot.y - view.y) * part };
}

/** The free input closest to a spot, within reach. */
export function inputNear(
  nodes: readonly EditorNode[],
  links: readonly EditorLink[],
  from: string,
  spot: Spot,
  reach: number,
) {
  let found: { node: string; port: string } | null = null;
  let least = reach;
  for (const node of nodes) {
    if (!canLink(from, node.id, links)) continue;
    for (const { id } of node.inputs ?? []) {
      const at = portSpot(node, 'inputs', id);
      const far = Math.hypot(at.x - spot.x, at.y - spot.y);
      if (far < least) {
        least = far;
        found = { node: node.id, port: id };
      }
    }
  }
  return found;
}

/** A card for the board that is not on it yet, with a name of its own. */
export function newCard(
  kind: EditorKind,
  nodes: readonly EditorNode[],
  spot: Spot,
  /** Its first input comes to this spot, for a wire that ends there. */
  atInput: boolean,
): EditorNode {
  const base = kind.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');
  let number = nodes.length + 1;
  while (nodes.some(({ id }) => id === `${base}-${number}`)) number += 1;
  const isPlugged = atInput && (kind.inputs?.length ?? 0) > 0;
  return {
    ...kind,
    id: `${base}-${number}`,
    x: Math.round(spot.x - (isPlugged ? 0 : WIDTH / 2)),
    y: Math.round(spot.y - (isPlugged ? HEAD + ROW / 2 : HEAD / 2)),
  };
}
