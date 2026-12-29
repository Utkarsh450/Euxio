import type { ComponentPropsWithRef, RefObject } from 'react';

export type VoiceNoteFailure = 'denied' | 'no-microphone' | 'unsupported' | 'failed';

export interface VoiceRecording {
  blob: Blob;
  /** Seconds. */
  duration: number;
}

/** One recording in progress. The microphone is the default source. */
export interface VoiceCapture {
  /** Loudness right now, from 0 to 1. */
  readLevel: () => number;
  stop: () => Promise<Blob>;
  cancel: () => void;
}

export interface VoiceNoteActions {
  start: () => void;
  stop: () => void;
  discard: () => void;
}

export interface VoiceNoteProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Runs when a recording is finished. Upload or save it here. */
  onRecord?: (recording: VoiceRecording) => void;
  onDiscard?: () => void;
  /** Seconds before it stops by itself. */
  maxDuration?: number;
  disabled?: boolean;
  /** Replaces the microphone, for example in tests. */
  capture?: () => Promise<VoiceCapture>;
  /** Lets other code start, stop or discard. */
  actionsRef?: RefObject<VoiceNoteActions | null>;
}

export interface FinishedNote {
  url: string;
  duration: number;
  levels: readonly number[];
}

export type VoiceNoteState =
  | { status: 'idle' | 'requesting' | 'recording' }
  | { status: 'recorded'; note: FinishedNote }
  | { status: 'error'; reason: VoiceNoteFailure };

export type VoiceNoteEvent =
  | { type: 'request' | 'grant' | 'reset' }
  | { type: 'finish'; note: FinishedNote }
  | { type: 'fail'; reason: VoiceNoteFailure };
