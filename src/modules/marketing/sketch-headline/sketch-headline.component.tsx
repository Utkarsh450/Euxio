import { useReducedMotion } from '@/shared/lib/use-reduced-motion';
import { EraserMascot } from './eraser-mascot.component';
import { PainterMascot } from './painter-mascot.component';
import { useSketch } from './sketch-headline.hook';
import { sketchHeadlineStyles as styles } from './sketch-headline.styles';
import type { Mark } from './sketch.script';

type Part = string | { mark: Mark; word: string };

interface SketchHeadlineProps {
  id: string;
  /** Each mark is used on one word. */
  lines: readonly [readonly Part[], readonly Part[]];
  text: string;
}

/** A headline that one mascot draws on with a crayon, and another wipes clean. */
export function SketchHeadline({ id, lines, text }: SketchHeadlineProps) {
  const { stage, canvas, painter, eraser, words } = useSketch(useReducedMotion());
  const write = (part: Part) =>
    typeof part === 'string' ? (
      part
    ) : (
      <span key={part.mark} ref={words[part.mark]}>
        {part.word}
      </span>
    );

  return (
    <div ref={stage} data-sketch className={styles.stage}>
      <canvas ref={canvas} aria-hidden className={styles.drawing} />
      <h2 id={id} className={styles.title}>
        {lines[0].map(write)}
        <br />
        {lines[1].map(write)}
      </h2>
      <p className={styles.text}>{text}</p>
      <div aria-hidden className={styles.mascots}>
        <PainterMascot ref={painter} />
        <EraserMascot ref={eraser} />
      </div>
    </div>
  );
}
