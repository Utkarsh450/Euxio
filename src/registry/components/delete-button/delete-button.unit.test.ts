import { describe, expect, it } from 'vitest';
import { letterMotion, mealTime } from './delete-button.motion';
import { nextDelete, resting, type DeleteEvent } from './delete-button.state';

const after = (...events: DeleteEvent[]) =>
  events.reduce((state, event) => nextDelete(state, event), resting).phase;

describe('nextDelete', () => {
  it('offers undo when both the letters and the server are done, in any order', () => {
    expect(after('press')).toBe('eating');
    expect(after('press', 'eaten')).toBe('eating');
    expect(after('press', 'saved')).toBe('eating');
    expect(after('press', 'eaten', 'saved')).toBe('undo');
    expect(after('press', 'saved', 'eaten')).toBe('undo');
  });

  it('goes back after a failure or an undo, and ends when the time is over', () => {
    expect(after('press', 'eaten', 'failed')).toBe('idle');
    expect(after('press', 'eaten', 'saved', 'undo')).toBe('idle');
    expect(after('press', 'eaten', 'saved', 'expired')).toBe('gone');
  });

  it('ignores events that come too late or too early', () => {
    expect(after('eaten', 'saved', 'expired')).toBe('idle');
    expect(after('press', 'press', 'undo')).toBe('eating');
    expect(after('press', 'eaten', 'saved', 'expired', 'undo')).toBe('gone');
    expect(after('press', 'failed', 'saved', 'eaten')).toBe('idle');
  });
});

describe('letterMotion', () => {
  it('sends each letter to the bin, one after the other', () => {
    const second = letterMotion(true, 1, 30, false);
    expect(second.x).toBe(-30);
    expect(letterMotion(true, 2, 30, false).transition?.delay).toBeGreaterThan(
      second.transition?.delay ?? 0,
    );
  });

  it('only fades without motion', () => {
    expect(letterMotion(true, 1, 30, true)).not.toHaveProperty('x');
  });

  it('takes longer for longer words', () => {
    expect(mealTime(9)).toBeGreaterThan(mealTime(2));
    expect(mealTime(0)).toBe(mealTime(1));
  });
});
