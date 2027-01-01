import { useRef, useState, type KeyboardEvent } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { changeOf, nextSquare, scoreOf, wordsFor, type Change } from './agent-evals.logic';
import { EvalSquare } from './agent-evals.square';
import { agentEvalsStyles as styles } from './agent-evals.styles';
import type { AgentEvalsProps } from './agent-evals.types';

const percent = (value: number) => `${value}%`;
const filters = [
  { value: 'broken', label: 'Broken now' },
  { value: 'fixed', label: 'Fixed now' },
] as const;

/** How many squares are in the first row. */
function columnsIn(grid: HTMLElement): number {
  const squares = [...grid.children].map((square) => square.getBoundingClientRect().top);
  return Math.max(1, squares.filter((top) => top === squares[0]).length);
}

/** Many tests at a glance. Choose a square to read what happened. */
export function AgentEvals({ title, cases, className, ...props }: AgentEvalsProps) {
  const grid = useRef<HTMLFieldSetElement>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [filter, setFilter] = useState<Change>(null);
  const { score, ended, change } = scoreOf(cases);
  const open = cases.find(({ id }) => id === chosen);

  function step(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!grid.current) return;
    const next = nextSquare(event.key, index, cases.length, columnsIn(grid.current));
    const one = next === undefined ? undefined : cases[next];
    if (!one) return;
    event.preventDefault();
    setChosen(one.id);
    grid.current.querySelector<HTMLElement>(`[data-square="${CSS.escape(one.id)}"]`)?.focus();
  }

  return (
    <section {...props} aria-label={title} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div className="min-w-0">
          <p className={styles.title}>{title}</p>
          <p className={styles.count}>
            {ended === cases.length ? `${ended} tests` : `${ended} of ${cases.length} tests`}
          </p>
        </div>
        <div className={styles.score}>
          <RollingNumber value={score} format={percent} className={styles.number} />
          {change !== 0 && (
            <span className={cn(styles.change, change > 0 ? styles.better : styles.worse)}>
              {Math.abs(change)} points {change > 0 ? 'better' : 'worse'}
            </span>
          )}
        </div>
      </div>
      <fieldset ref={grid} aria-label="Tests" className={styles.grid}>
        {cases.map((one, index) => (
          <EvalSquare
            key={one.id}
            one={one}
            chosen={one.id === chosen}
            reachable={open ? one.id === chosen : index === 0}
            dim={filter !== null && changeOf(one) !== filter}
            onChoose={() => setChosen(one.id === chosen ? null : one.id)}
            onKeyDown={(event) => step(event, index)}
          />
        ))}
      </fieldset>
      <div className={styles.filters}>
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(filter === value ? null : value)}
            className={styles.filter}
          >
            {label}{' '}
            <span className="tabular-nums">
              {cases.filter((one) => changeOf(one) === value).length}
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className={styles.detail}>
        {open ? (
          <>
            <p className={styles.name}>{wordsFor(open)}</p>
            {open.detail && <p className={styles.quiet}>{open.detail}</p>}
          </>
        ) : (
          <p className={styles.quiet}>Choose a square to see what happened.</p>
        )}
      </div>
    </section>
  );
}
