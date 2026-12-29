export type DeletePhase = 'idle' | 'eating' | 'undo' | 'gone';

export interface DeleteState {
  phase: DeletePhase;
  /** Undo is offered once the letters are eaten and the server agreed, in any order. */
  eaten: boolean;
  saved: boolean;
}

export type DeleteEvent = 'press' | 'eaten' | 'saved' | 'failed' | 'undo' | 'expired';

export const resting: DeleteState = { phase: 'idle', eaten: false, saved: false };

const chewing = (eaten: boolean, saved: boolean): DeleteState => ({
  phase: eaten && saved ? 'undo' : 'eating',
  eaten,
  saved,
});

/** Events that do not fit the phase change nothing, so late answers are harmless. */
export function nextDelete(state: DeleteState, event: DeleteEvent): DeleteState {
  const { phase, eaten, saved } = state;
  if (phase === 'idle') return event === 'press' ? chewing(false, false) : state;
  if (phase === 'eating') {
    if (event === 'eaten') return chewing(true, saved);
    if (event === 'saved') return chewing(eaten, true);
    return event === 'failed' ? resting : state;
  }
  if (phase === 'undo') {
    if (event === 'undo') return resting;
    if (event === 'expired') return { ...state, phase: 'gone' };
  }
  return state;
}
