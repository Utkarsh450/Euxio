import { useReducedMotion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Cell } from './split-flap.cell';
import { lettersOf } from './split-flap.letters';
import type { SplitFlapProps } from './split-flap.types';

/** A board like in an old station. Screen readers get the lines as plain text. */
export function SplitFlap({
  lines,
  columns = Math.max(1, ...lines.map((line) => line.length)),
  pace = 0.09,
  className,
  ...props
}: SplitFlapProps) {
  const still = useReducedMotion() ?? false;
  return (
    <div
      {...props}
      // Letters stand in the order of the word, also on a page that runs from right to left.
      dir="ltr"
      className={cn(
        'inline-flex flex-col gap-[0.16em] rounded-[0.5em] bg-[#101114] p-[0.42em] font-mono text-2xl font-semibold shadow-[inset_0_1px_1px_rgb(255_255_255/0.12)]',
        className,
      )}
    >
      {lines.map((line, row) => (
        // A line keeps its place on the board, whatever it says.
        // oxlint-disable-next-line react/no-array-index-key
        <p key={row}>
          <span className="sr-only">{line}</span>
          <span aria-hidden className="flex gap-[0.08em]">
            {lettersOf(line, columns).map((letter, column) => (
              <Cell
                // The same is true for a letter. Without movement it is a new one each time.
                // oxlint-disable-next-line react/no-array-index-key
                key={still ? `${column}${letter}` : column}
                goal={letter}
                pace={pace}
                delay={column * 0.03 + row * 0.12}
              />
            ))}
          </span>
        </p>
      ))}
    </div>
  );
}
