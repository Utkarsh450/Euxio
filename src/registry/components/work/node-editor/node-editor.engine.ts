import { fitView, portSpot, zoomAt, type Spot, type View } from './node-editor.graph';
import {
  along,
  cord,
  curveOf,
  floatAt,
  floatTo,
  inHand,
  leanOf,
  letGo,
  onBoard,
  pathOf,
  sagOf,
  spotOf,
  type Curve,
  type Floating,
} from './node-editor.motion';
import type { EditorLink, EditorNode } from './node-editor.types';

export interface Draft {
  node: string;
  port: string;
  /** Where its loose end is. Null while it was only started with a press. */
  end: Spot | null;
  target: { node: string; port: string } | null;
}

interface Scene {
  nodes: readonly EditorNode[];
  links: readonly EditorLink[];
  draft: Draft | null;
  /** The card in the hand. */
  lifted: string | null;
}

interface Wire {
  belly: Floating;
  middle: Spot;
}

/** The buttons at the lower edge lie over the board. No card starts below them. */
const TOOLS = 52;
/** Width of the gaps between the dots of the board. */
const GAP = 22;
/** How many lights run through a wire, and how long one needs. */
const LIGHTS = 3;
const RUN = 1.15;

/**
 * Draws what moves: cards, wires and the board. It writes to the page directly, because all of it
 * can change on every frame, and React has nothing to decide there.
 */
export function createBoard(board: HTMLElement, space: HTMLElement, still: boolean) {
  let scene: Scene = { nodes: [], links: [], draft: null, lifted: null };
  let view: View = { x: 0, y: 0, zoom: 1 };
  let goal: View | null = null;
  const drift = { x: 0, y: 0 };
  const cards = new Map<string, Floating>();
  const wires = new Map<string, Wire>();
  /** The loose end of the wire in the hand, or of one that was let go. */
  let loose: { from: { node: string; port: string }; at: Floating } | null = null;
  let frame = 0;
  let last = 0;
  let time = 0;

  const find = (kind: string, id: string) =>
    space.querySelector<HTMLElement & SVGElement>(`[data-${kind}="${CSS.escape(id)}"]`);

  function showView() {
    space.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
    board.style.setProperty('--at', `${view.x}px ${view.y}px`);
    board.style.setProperty('--gap', `${GAP * view.zoom}px ${GAP * view.zoom}px`);
  }

  function moveView(seconds: number): boolean {
    if (goal) {
      const part = still ? 1 : 1 - Math.exp(-seconds * 13);
      view = {
        x: view.x + (goal.x - view.x) * part,
        y: view.y + (goal.y - view.y) * part,
        zoom: view.zoom + (goal.zoom - view.zoom) * part,
      };
      if (Math.abs(goal.zoom - view.zoom) < 0.0005 && Math.abs(goal.x - view.x) < 0.2) {
        view = goal;
        goal = null;
      }
    } else if (Math.hypot(drift.x, drift.y) > 8) {
      // A board that was pushed slides on for a moment.
      view = { ...view, x: view.x + drift.x * seconds, y: view.y + drift.y * seconds };
      const slower = Math.exp(-seconds * 4.6);
      drift.x *= slower;
      drift.y *= slower;
    } else return false;
    showView();
    return true;
  }

  function moveCards(seconds: number): boolean {
    let moves = false;
    for (const node of scene.nodes) {
      const isHeld = scene.lifted === node.id;
      const float = cards.get(node.id) ?? floatAt(node);
      cards.set(node.id, float);
      if (still) Object.assign(float, floatAt(node));
      else if (floatTo(float, node, seconds, isHeld ? inHand : onBoard)) moves = true;
      const lean = still || !isHeld ? leanOf(float.x.speed) * 0.5 : leanOf(float.x.speed);
      const element = find('node', node.id);
      if (element) {
        element.style.transform = `translate(${float.x.at}px, ${float.y.at}px) rotate(${lean}deg)`;
      }
    }
    for (const id of cards.keys()) {
      if (!scene.nodes.some((node) => node.id === id)) cards.delete(id);
    }
    return moves;
  }

  /** Where a port is right now, and not where it will be. */
  function portNow(id: string, side: 'inputs' | 'outputs', port: string): Spot | null {
    const node = scene.nodes.find((one) => one.id === id);
    const float = cards.get(id);
    return node && float ? portSpot({ ...node, ...spotOf(float) }, side, port) : null;
  }

  function lightUp(id: string, curve: Curve, isFlowing: boolean) {
    const lights = find('lights', id);
    if (!lights) return;
    lights.style.opacity = isFlowing ? '1' : '0';
    if (!isFlowing) return;
    for (const [index, light] of [...lights.children].entries()) {
      const part = still ? (index + 1) / (LIGHTS + 1) : (time / RUN + index / LIGHTS) % 1;
      const { x, y } = along(curve, part);
      light.setAttribute(
        'transform',
        `translate(${x} ${y}) scale(${Math.sin(part * Math.PI) ** 0.4})`,
      );
    }
  }

  function moveWires(seconds: number): boolean {
    let moves = false;
    for (const { id, from, fromPort, to, toPort, flowing = false } of scene.links) {
      const start = portNow(from, 'outputs', fromPort);
      const end = portNow(to, 'inputs', toPort);
      if (!start || !end) continue;
      const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
      const rest = { x: 0, y: sagOf(start, end) };
      let wire = wires.get(id);
      if (!wire) {
        wire = { belly: floatAt(rest), middle };
        // It was just plugged in, so it still swings from the hand.
        wire.belly.y.speed = still ? 0 : 420;
        wires.set(id, wire);
      }
      if (still) wire.belly = floatAt(rest);
      else {
        // The ends are pulled along, and the belly comes after them.
        wire.belly.x.at -= (middle.x - wire.middle.x) * 0.55;
        wire.belly.y.at -= (middle.y - wire.middle.y) * 0.55;
        if (floatTo(wire.belly, rest, seconds, cord)) moves = true;
      }
      wire.middle = middle;
      const curve = curveOf(start, end, spotOf(wire.belly));
      const path = pathOf(curve);
      for (const line of space.querySelectorAll(`[data-wire="${CSS.escape(id)}"] path`)) {
        line.setAttribute('d', path);
      }
      const cut = find('cut', id);
      if (cut) {
        const spot = along(curve, 0.5);
        cut.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
      }
      lightUp(id, curve, flowing);
      if (flowing && !still) moves = true;
    }
    for (const id of wires.keys()) {
      if (!scene.links.some((link) => link.id === id)) wires.delete(id);
    }
    return moves;
  }

  function moveLoose(seconds: number): boolean {
    const line = space.querySelector('[data-loose]');
    const { draft } = scene;
    if (draft?.end) {
      const start = portNow(draft.node, 'outputs', draft.port);
      if (!loose && start) loose = { from: draft, at: floatAt(start) };
      if (loose) loose.from = draft;
    }
    if (!loose || !line) return false;
    const start = portNow(loose.from.node, 'outputs', loose.from.port);
    if (!start) {
      loose = null;
      line.setAttribute('d', '');
      return false;
    }
    // Close to an input it is drawn in, like by a magnet.
    const target = draft?.target && portNow(draft.target.node, 'inputs', draft.target.port);
    const wanted = target ?? draft?.end ?? start;
    const moves = floatTo(loose.at, wanted, still ? 1 : seconds, draft?.end ? inHand : letGo);
    const end = spotOf(loose.at);
    const isHome = !draft?.end && (still || Math.hypot(end.x - start.x, end.y - start.y) < 3);
    if (isHome) {
      loose = null;
      line.setAttribute('d', '');
      return false;
    }
    const hangs = { x: 0, y: sagOf(start, end) * 1.3 };
    line.setAttribute('d', pathOf(curveOf(start, end, hangs)));
    return moves;
  }

  function tick(now: number) {
    const seconds = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += seconds;
    const moves = [moveView(seconds), moveCards(seconds), moveWires(seconds), moveLoose(seconds)];
    frame = moves.some(Boolean) ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (frame !== 0) return;
    last = performance.now() - 1000 / 60;
    frame = requestAnimationFrame(tick);
  }

  return {
    get view() {
      return view;
    },
    /** What React knows has changed. */
    show(next: Scene) {
      // The wire in the hand became a real one, so it does not jump back.
      if (scene.draft?.target && !next.draft && next.links !== scene.links) {
        loose = null;
        space.querySelector('[data-loose]')?.setAttribute('d', '');
      }
      scene = next;
      // New cards and wires have their place before they are seen.
      moveCards(0);
      moveWires(0);
      wake();
    },
    pan(x: number, y: number) {
      goal = null;
      Object.assign(drift, { x: 0, y: 0 });
      view = { ...view, x: view.x + x, y: view.y + y };
      showView();
    },
    fling(x: number, y: number) {
      if (still) return;
      Object.assign(drift, { x, y });
      wake();
    },
    zoom(by: number, spot: Spot, glides: boolean) {
      const next = zoomAt(goal ?? view, by, spot);
      Object.assign(drift, { x: 0, y: 0 });
      if (glides) {
        goal = next;
        wake();
      } else {
        goal = null;
        view = next;
        showView();
      }
    },
    fit(glides: boolean) {
      const room = { width: board.clientWidth, height: board.clientHeight - TOOLS };
      Object.assign(drift, { x: 0, y: 0 });
      goal = fitView(scene.nodes, room);
      if (!glides) {
        view = goal;
        goal = null;
        showView();
      }
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
