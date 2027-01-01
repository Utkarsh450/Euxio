import type { EvalCase } from './agent-evals.types';

const share = (part: number, all: number) => (all === 0 ? 0 : Math.round((part / all) * 100));

/** The score of what has finished, and how much better or worse it is than before. */
export function scoreOf(cases: readonly EvalCase[]) {
  const ended = cases.filter(({ result }) => result === 'passed' || result === 'failed');
  const passed = ended.filter(({ result }) => result === 'passed').length;
  const compared = ended.filter(({ before }) => before !== undefined);
  const score = share(passed, ended.length);
  const now = compared.filter(({ result }) => result === 'passed').length;
  const then = compared.filter(({ before }) => before === 'passed').length;
  return {
    score,
    ended: ended.length,
    /** In percent points, over the cases that both versions had. */
    change: share(now, compared.length) - share(then, compared.length),
  };
}

export type Change = 'broken' | 'fixed' | null;

export function changeOf({ result, before }: EvalCase): Change {
  if (result === 'failed' && before === 'passed') return 'broken';
  return result === 'passed' && before === 'failed' ? 'fixed' : null;
}

/** What a square says to screen readers. */
export function wordsFor(one: EvalCase): string {
  const change = changeOf(one);
  const extra =
    change === 'broken' ? ', worked before' : change === 'fixed' ? ', failed before' : '';
  return `${one.name}: ${one.result}${extra}`;
}

/** Where the arrow keys lead in a grid, or undefined for other keys. */
export function nextSquare(key: string, now: number, count: number, columns: number) {
  const moves: Readonly<Record<string, number>> = {
    ArrowRight: now + 1,
    ArrowLeft: now - 1,
    ArrowDown: now + columns,
    ArrowUp: now - columns,
    Home: 0,
    End: count - 1,
  };
  const next = moves[key];
  return next === undefined || next < 0 || next >= count ? undefined : next;
}
