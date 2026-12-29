import { describe, expect, it } from 'vitest';
import { formatTime, loudness, summarizeLevels } from './voice-note.audio';
import { failureReason } from './voice-note.capture';
import { voiceNoteReducer } from './voice-note.machine';
import type { VoiceNoteEvent, VoiceNoteState } from './voice-note.types';
import { barLevel, SAMPLE_MS, waveShift } from './voice-note.wave';

const note = { url: 'blob:1', duration: 2, levels: [] };
const states: Record<string, VoiceNoteState> = {
  idle: { status: 'idle' },
  requesting: { status: 'requesting' },
  recording: { status: 'recording' },
  recorded: { status: 'recorded', note },
  error: { status: 'error', reason: 'denied' },
};
const events: Record<string, VoiceNoteEvent> = {
  request: { type: 'request' },
  grant: { type: 'grant' },
  finish: { type: 'finish', note },
  fail: { type: 'fail', reason: 'failed' },
  reset: { type: 'reset' },
};
const moves: Record<string, Record<string, string>> = {
  idle: { request: 'requesting' },
  requesting: { grant: 'recording', fail: 'error', reset: 'idle' },
  recording: { finish: 'recorded', fail: 'error', reset: 'idle' },
  recorded: { reset: 'idle' },
  error: { request: 'requesting', reset: 'idle' },
};

describe('voiceNoteReducer', () => {
  const cases = Object.keys(states).flatMap((from) =>
    Object.keys(events).map((event) => [from, event, moves[from]?.[event] ?? from] as const),
  );
  it.each(cases)('%s + %s -> %s', (from, event, to) => {
    const state = states[from];
    const action = events[event];
    if (!state || !action) throw new Error('Unknown case');
    expect(voiceNoteReducer(state, action).status).toBe(to);
  });
});

it.each([
  [0, '0:00'],
  [9.9, '0:09'],
  [65.4, '1:05'],
  [-1, '0:00'],
])('formats %s as %s', (seconds, text) => {
  expect(formatTime(seconds)).toBe(text);
});

describe('levels', () => {
  it('hears silence as 0 and never goes above 1', () => {
    expect(loudness(new Float32Array(8))).toBe(0);
    expect(loudness(new Float32Array(0))).toBe(0);
    expect(loudness(new Float32Array(8).fill(1))).toBe(1);
  });

  it('keeps the peaks when it shortens or stretches', () => {
    expect(summarizeLevels([0.1, 0.9, 0.2, 0.4], 2)).toEqual([0.9, 0.4]);
    expect(summarizeLevels([0.5], 3)).toEqual([0.5, 0.5, 0.5]);
    expect(summarizeLevels([], 2)).toEqual([0, 0]);
  });
});

it.each([
  ['NotAllowedError', 'denied'],
  ['NotFoundError', 'no-microphone'],
  ['NotSupportedError', 'unsupported'],
  ['AbortError', 'failed'],
])('explains %s as %s', (name, reason) => {
  expect(failureReason(new DOMException('', name))).toBe(reason);
});

describe('live wave', () => {
  it('moves by exactly one bar between two levels, then waits', () => {
    expect(waveShift(1000, 1000)).toBe(0);
    expect(waveShift(1000 + SAMPLE_MS / 2, 1000)).toBe(0.5);
    expect(waveShift(9000, 1000)).toBe(1);
  });

  it('does not jump when a new level arrives', () => {
    const before = barLevel({ levels: [0.2, 0.8], measuredAt: 0 }, 0, SAMPLE_MS);
    const after = barLevel({ levels: [0.2, 0.8, 0.5], measuredAt: SAMPLE_MS }, 1, SAMPLE_MS);
    expect(after).toBeCloseTo(before);
  });

  it('starts a new bar as a dot and grows it to its full height', () => {
    const live = { levels: [0.6], measuredAt: 0 };
    expect(barLevel(live, 0, 0)).toBe(0);
    expect(barLevel(live, 0, 1000)).toBeCloseTo(0.6);
    expect(barLevel(live, 5, 1000)).toBe(0);
  });
});
