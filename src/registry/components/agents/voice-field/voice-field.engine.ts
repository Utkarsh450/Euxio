import { createCanvasStage, type EngineParts } from '@/registry/core/canvas-engine';
import { dotsAt, STEP } from './voice-field.hill';

export interface FieldSettings {
  level: () => number;
  listening: boolean;
}

interface Target {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface Spark {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  /** How far it swings to the side on its way. */
  swing: number;
  age: number;
  life: number;
}

const DOT = 4;
/** The part of the field that the hill may fill. */
const TALLEST = 0.62;
const SPARKS = 70;
const FLIGHT = 0.85;

/** Draws the hill, and lets sparks fly from it to the words. */
export function createVoiceEngine({
  host,
  canvas,
  settings: first,
  still,
}: EngineParts<FieldSettings>) {
  let settings = first;
  let level = 0;
  let time = 0;
  let sparks: Spark[] = [];

  const stage = createCanvasStage(host, canvas, { paint });
  if (!stage) return null;

  const topOf = (column: number, columns: number) => {
    const most = Math.floor((stage.size.height * TALLEST) / STEP);
    return dotsAt(column, columns, level, still ? 0 : time, most);
  };

  function paint(seconds: number): boolean {
    if (!stage) return false;
    const { pen, size } = stage;
    time += seconds;
    const goal = settings.listening ? Math.max(0, Math.min(1, settings.level())) : 0;
    // Up at once, down slowly, as ears are used to it.
    level += (goal - level) * (1 - Math.exp(-seconds * (goal > level ? 22 : 7)));
    pen.clearRect(0, 0, size.width, size.height);
    pen.fillStyle = stage.ink();
    const columns = Math.floor(size.width / STEP);
    const left = (size.width - columns * STEP) / 2;
    for (let column = 0; column < columns; column += 1) {
      const top = topOf(column, columns);
      for (let row = 0; row < top; row += 1) {
        // A few glow, most are faint, and it gets calmer at the top.
        const twinkle = Math.sin(column * 12.9 + row * 78.2 + (still ? 0 : time * 3)) * 0.5 + 0.5;
        pen.globalAlpha = (0.16 + 0.84 * twinkle ** 3) * (settings.listening ? 1 : 0.5);
        pen.fillRect(left + column * STEP, size.height - (row + 1) * STEP, DOT, DOT);
      }
    }
    sparks = sparks.filter((spark) => {
      spark.age += seconds;
      return spark.age < spark.life;
    });
    for (const { fromX, fromY, toX, toY, swing, age, life } of sparks) {
      if (age < 0) continue;
      const part = age / life;
      const eased = part * part * (3 - 2 * part);
      const x = fromX + (toX - fromX) * eased + Math.sin(part * Math.PI) * swing;
      const y = fromY + (toY - fromY) * eased - Math.sin(part * Math.PI) * 14;
      // They get small and land, and the word takes over.
      const side = DOT * (0.9 - 0.45 * part);
      pen.globalAlpha = Math.min(1, part * 6) * (part > 0.85 ? (1 - part) / 0.15 : 1);
      pen.fillRect(x, y, side, side);
    }
    pen.globalAlpha = 1;
    return !still && (settings.listening || level > 0.004 || sparks.length > 0);
  }

  return {
    change(next: FieldSettings) {
      settings = next;
      stage.wake();
    },
    /** Builds a word at this place, in the pixels of the field. */
    fly({ x, y, width, height }: Target) {
      if (still) return;
      const columns = Math.floor(stage.size.width / STEP);
      const left = (stage.size.width - columns * STEP) / 2;
      for (let count = 0; count < SPARKS; count += 1) {
        // From anywhere on the surface of the hill, most of them from its middle.
        const middle = columns / 2 + (Math.random() + Math.random() - 1) * columns * 0.24;
        const column = Math.round(middle);
        sparks.push({
          fromX: left + column * STEP,
          fromY: stage.size.height - topOf(column, columns) * STEP,
          toX: x + Math.random() * width,
          toY: y + height * (0.2 + Math.random() * 0.6),
          swing: (Math.random() - 0.5) * 70,
          age: -Math.random() * 0.25,
          life: FLIGHT * (0.7 + Math.random() * 0.3),
        });
      }
      stage.wake();
    },
    destroy: stage.destroy,
  };
}
