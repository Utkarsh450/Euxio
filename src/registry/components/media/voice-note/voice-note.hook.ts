import { useEffect, useImperativeHandle, useReducer, useRef, useState } from 'react';
import { summarizeLevels } from './voice-note.audio';
import { captureMicrophone, failureReason } from './voice-note.capture';
import { voiceNoteReducer } from './voice-note.machine';
import type { VoiceCapture, VoiceNoteProps } from './voice-note.types';
import { SAMPLE_MS, type LiveLevels } from './voice-note.wave';
import { playSound } from '@/registry/core/sound';

/** A press at least this long counts as holding. Shorter ones record hands-free. */
export const HOLD_MS = 350;

/** Pixels to the left before letting go throws the recording away. */
export const CANCEL_DISTANCE = 90;

interface Session {
  capture: VoiceCapture;
  startedAt: number;
  levels: number[];
  timer: ReturnType<typeof setInterval>;
}

type RecorderOptions = Pick<
  VoiceNoteProps,
  'onRecord' | 'onDiscard' | 'maxDuration' | 'capture' | 'actionsRef'
>;

/** Runs one recording at a time, and always lets go of the microphone. */
export function useVoiceRecorder({
  onRecord,
  onDiscard,
  maxDuration = 60,
  capture: startCapture = captureMicrophone,
  actionsRef,
}: RecorderOptions) {
  const [state, dispatch] = useReducer(voiceNoteReducer, { status: 'idle' });
  /** Whole seconds, so the page only updates when the clock does. */
  const [seconds, setSeconds] = useState(0);
  const live = useRef<LiveLevels>({ levels: [], measuredAt: 0 });
  const session = useRef<Session | null>(null);
  /** Changes whenever earlier work should be ignored. */
  const run = useRef(0);
  const url = useRef<string | null>(null);

  function letGo() {
    run.current += 1;
    if (session.current) {
      clearInterval(session.current.timer);
      session.current.capture.cancel();
      session.current = null;
    }
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
  }

  // oxlint-disable-next-line react/exhaustive-deps, react/exhaustive-effect-dependencies -- letGo only touches refs
  useEffect(() => letGo, []);

  async function stop() {
    const current = session.current;
    if (!current) return;
    playSound('off');
    session.current = null;
    clearInterval(current.timer);
    const thisRun = run.current;
    const duration = Math.min((performance.now() - current.startedAt) / 1000, maxDuration);
    const blob = await current.capture.stop();
    if (thisRun !== run.current) return;
    url.current = URL.createObjectURL(blob);
    dispatch({
      type: 'finish',
      note: { url: url.current, duration, levels: summarizeLevels(current.levels) },
    });
    onRecord?.({ blob, duration });
  }

  async function start() {
    if (state.status !== 'idle' && state.status !== 'error') return;
    playSound('on');
    run.current += 1;
    const thisRun = run.current;
    live.current = { levels: [], measuredAt: 0 };
    setSeconds(0);
    dispatch({ type: 'request' });
    try {
      const capture = await startCapture();
      if (thisRun !== run.current) {
        capture.cancel();
        return;
      }
      const startedAt = performance.now();
      const levels: number[] = [];
      const timer = setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        levels.push(capture.readLevel());
        live.current = { levels, measuredAt: performance.now() };
        setSeconds(Math.floor(elapsed));
        if (elapsed >= maxDuration) void stop();
      }, SAMPLE_MS);
      session.current = { capture, startedAt, levels, timer };
      dispatch({ type: 'grant' });
    } catch (error) {
      if (thisRun === run.current) dispatch({ type: 'fail', reason: failureReason(error) });
    }
  }

  function discard() {
    letGo();
    dispatch({ type: 'reset' });
    onDiscard?.();
  }

  useImperativeHandle(actionsRef, () => ({
    start: () => void start(),
    stop: () => void stop(),
    discard,
  }));

  return { state, seconds, live, start, stop, discard };
}

type Recorder = ReturnType<typeof useVoiceRecorder>;

/** Hold to record, or press once to start and again to stop. Slide left while holding to cancel. */
export function useHoldPress({ state, start, stop, discard }: Recorder) {
  const pressedAt = useRef<number | null>(null);
  const startX = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);
  const [slide, setSlide] = useState(0);
  const cancelling = slide >= CANCEL_DISTANCE;

  /** Pass the pointer's x position. Leave it out for keys and clicks, which cannot slide. */
  function press(x?: number) {
    if (state.status === 'recording') void stop();
    else if (state.status === 'requesting') discard();
    else {
      pressedAt.current = performance.now();
      startX.current = x ?? null;
      setSlide(0);
      setHolding(true);
      void start();
    }
  }

  function move(x: number) {
    if (pressedAt.current === null || startX.current === null) return;
    setSlide(Math.max(0, startX.current - x));
  }

  function release() {
    if (pressedAt.current === null) return;
    const held = performance.now() - pressedAt.current >= HOLD_MS;
    pressedAt.current = null;
    startX.current = null;
    setHolding(false);
    setSlide(0);
    if (cancelling) discard();
    else if (held && state.status === 'recording') void stop();
  }

  return { holding, slide, cancelling, press, move, release };
}
