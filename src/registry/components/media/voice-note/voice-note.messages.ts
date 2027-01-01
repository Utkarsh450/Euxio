import { formatTime } from './voice-note.audio';
import type { VoiceNoteFailure, VoiceNoteState } from './voice-note.types';

export const failureMessages: Record<VoiceNoteFailure, string> = {
  denied: 'Microphone access is blocked. Allow it in your browser, then try again.',
  'no-microphone': 'No microphone found. Connect one, then try again.',
  unsupported: 'This browser can’t record here. Try another browser, or a secure page.',
  failed: 'Recording didn’t start. Try again.',
};

/** What screen readers hear when the state changes. */
export function announcement(state: VoiceNoteState): string {
  if (state.status === 'recording') return 'Recording';
  if (state.status === 'recorded') return `Recorded ${formatTime(state.note.duration)}`;
  return '';
}
