import { arrow, resample, ring, squiggle, type Box, type Point } from './sketch.path';

export const actors = ['painter', 'eraser'] as const;
export type Actor = (typeof actors)[number];

/** The three things that are drawn: around, towards and under a word. */
export type Mark = 'ring' | 'arrow' | 'line';

export interface Step {
  actor: Actor;
  points: Point[];
  start: number;
  end: number;
  /** How thick the line is. Zero while the mascot only walks. */
  width: number;
  ink: string;
}

export interface Script {
  steps: Step[];
  /** When the drawing is finished. */
  drawn: number;
  length: number;
}

const inks = { ring: '#9b7bff', arrow: '#ff3b6b', line: '#16c784' } as const;

const LOOK = 3200;
const REST = 900;

/** One round: the painter draws three marks, then the eraser takes them away. */
export function writeScript(words: Record<Mark, Box>, stageWidth: number): Script {
  const unit = words.ring.height;
  const marks = [
    { points: ring(words.ring), ink: inks.ring, time: 1150 },
    { points: arrow(words.arrow, stageWidth), ink: inks.arrow, time: 1500 },
    { points: squiggle(words.line), ink: inks.line, time: 900 },
  ];
  const steps: Step[] = [];
  let now = 0;
  let place: Point = { x: 0, y: 0 };

  function add(actor: Actor, points: Point[], time: number, width = 0, ink = '') {
    steps.push({ actor, points, start: now, end: now + time, width, ink });
    now += time;
    place = points.at(-1) ?? place;
  }
  const aside = ({ x, y }: Point) => ({
    x: Math.min(Math.max(x - unit, unit * 0.2), stageWidth - unit * 1.4),
    y: y - unit,
  });

  function round(actor: Actor) {
    const isEraser = actor === 'eraser';
    place = aside(marks[0]?.points[0] ?? place);
    for (const { points, ink, time } of marks) {
      add(actor, resample([place, points[0] ?? place]), isEraser ? 380 : 520, 0, ink);
      add(actor, points, isEraser ? time * 0.7 : time, unit * (isEraser ? 0.56 : 0.21), ink);
    }
  }

  round('painter');
  const drawn = now;
  add('painter', resample([place, aside(place)]), 450);
  now += LOOK;
  round('eraser');
  add('eraser', resample([place, aside(place)]), 450);
  return { steps, drawn, length: now + REST };
}

const ease = (part: number) => part * part * (3 - 2 * part);

/** How far along its line a step is, from 0 to 1. */
export const progress = ({ start, end }: Step, time: number) =>
  ease(Math.min(1, Math.max(0, (time - start) / (end - start))));
