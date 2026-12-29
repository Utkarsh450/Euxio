import { Mic, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { cn } from '@/registry/core/utils';
import { VoiceNotePlayer } from './voice-note-player.component';
import { VoiceNoteLiveWave } from './voice-note-live-wave.component';
import { formatTime } from './voice-note.audio';
import { useHoldPress, useVoiceRecorder } from './voice-note.hook';
import { announcement, failureMessages } from './voice-note.messages';
import { fadeIn, instant, pillPull, pillSpring, pillWidth } from './voice-note.motion';
import { voiceNoteStyles as styles } from './voice-note.styles';
import type { VoiceNoteProps } from './voice-note.types';

const isPressKey = (key: string) => key === ' ' || key === 'Enter';

/** Hold to record, slide left to cancel, let go to listen. A quick press records hands-free. */
export function VoiceNote({
  onRecord,
  onDiscard,
  maxDuration,
  disabled = false,
  capture,
  actionsRef,
  className,
  ...props
}: VoiceNoteProps) {
  const recorder = useVoiceRecorder({
    ...(onRecord && { onRecord }),
    ...(onDiscard && { onDiscard }),
    ...(maxDuration !== undefined && { maxDuration }),
    ...(capture && { capture }),
    ...(actionsRef && { actionsRef }),
  });
  const { state, seconds, live, discard } = recorder;
  const { holding, slide, cancelling, press, move, release } = useHoldPress(recorder);
  const pillRef = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  const hintId = useId();
  const reducedMotion = useReducedMotion();
  const recorded = state.status === 'recorded';
  const recording = state.status === 'recording';
  const waiting = state.status === 'requesting';
  const listening = recording || waiting;

  // The record button and the player replace each other, so hand the focus over.
  useEffect(() => {
    if (hadFocus.current) {
      pillRef.current?.querySelector<HTMLElement>('[data-voice-note-focus]')?.focus();
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- runs when they swap
  }, [recorded]);

  let hint = '';
  if (state.status === 'error') hint = failureMessages[state.reason];
  else if (cancelling) hint = 'Let go to cancel';
  else if (waiting) hint = 'Waiting for your microphone';
  else if (recording) hint = holding ? '‹ Slide to cancel' : 'Press again to finish';

  return (
    <div {...props} className={cn(styles.root, className)}>
      <motion.div
        ref={pillRef}
        className={styles.pill}
        initial={false}
        animate={{
          width: pillWidth[state.status],
          x: reducedMotion ? 0 : pillPull(slide),
          opacity: cancelling ? 0.55 : 1,
        }}
        transition={reducedMotion ? instant : pillSpring}
        onFocus={() => {
          hadFocus.current = true;
        }}
        onBlur={(event) => {
          // No new target means the focused button was replaced, not left.
          if (event.relatedTarget) hadFocus.current = false;
        }}
      >
        {recorded ? (
          <VoiceNotePlayer key={state.note.url} note={state.note} onDiscard={discard} />
        ) : (
          <button
            type="button"
            data-voice-note-focus=""
            disabled={disabled}
            aria-label={recording ? 'Finish recording' : waiting ? 'Cancel recording' : undefined}
            aria-describedby={hint ? hintId : undefined}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              capturePointer(event.currentTarget, event.pointerId);
              press(event.clientX);
            }}
            onPointerMove={(event) => move(event.clientX)}
            onPointerUp={release}
            onPointerCancel={release}
            onBlur={release}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && state.status !== 'idle') discard();
              if (!isPressKey(event.key)) return;
              event.preventDefault();
              if (!event.repeat) press();
            }}
            onKeyUp={(event) => {
              if (!isPressKey(event.key)) return;
              event.preventDefault();
              release();
            }}
            onClick={(event) => {
              // Screen readers and voice control click without a pointer or key.
              if (event.detail !== 0) return;
              press();
              release();
            }}
            className={styles.record}
          >
            {listening ? (
              <motion.span key="recording" {...fadeIn} className={styles.listening}>
                <span className={styles.signal}>
                  <span
                    className={cn(
                      styles.dot,
                      recording && styles.dotLive,
                      cancelling && styles.gone,
                    )}
                  />
                  <X aria-hidden className={cn(styles.cancel, !cancelling && styles.gone)} />
                </span>
                <span className={styles.time}>{formatTime(seconds)}</span>
                <VoiceNoteLiveWave source={live} />
              </motion.span>
            ) : (
              <motion.span key="ready" {...fadeIn} className={styles.content}>
                <Mic aria-hidden className={styles.mic} />
                {state.status === 'error' ? 'Try again' : 'Hold to record'}
              </motion.span>
            )}
          </button>
        )}
      </motion.div>
      <p
        id={hintId}
        role={state.status === 'error' ? 'alert' : undefined}
        className={cn(styles.hint, state.status === 'error' && styles.error)}
      >
        {/* A new element for each message, so each one fades in. */}
        <span key={hint} className={cn(styles.hintText, waiting && styles.hintLate)}>
          {hint}
        </span>
      </p>
      <output className="sr-only">{announcement(state)}</output>
    </div>
  );
}
