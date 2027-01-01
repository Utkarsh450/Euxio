import { Check, X } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { cn } from '@/registry/core/utils';
import { changeOf, wordsFor } from './agent-evals.logic';
import { agentEvalsStyles as styles } from './agent-evals.styles';
import type { EvalCase } from './agent-evals.types';

interface EvalSquareProps {
  one: EvalCase;
  chosen: boolean;
  /** Only one square is a tab stop. The arrow keys lead to the others. */
  reachable: boolean;
  dim: boolean;
  onChoose: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

/** A failure has a cross and a repaired one a check, so it never depends on color. */
export function EvalSquare({ one, chosen, reachable, dim, onChoose, onKeyDown }: EvalSquareProps) {
  const fixed = changeOf(one) === 'fixed';
  return (
    <button
      type="button"
      tabIndex={reachable ? 0 : -1}
      aria-pressed={chosen}
      aria-label={wordsFor(one)}
      title={one.name}
      data-square={one.id}
      onClick={onChoose}
      onKeyDown={onKeyDown}
      className={cn(styles.square, styles[one.result], fixed && styles.fixed, dim && styles.dim)}
    >
      {one.result === 'failed' && <X aria-hidden />}
      {fixed && <Check aria-hidden />}
    </button>
  );
}
