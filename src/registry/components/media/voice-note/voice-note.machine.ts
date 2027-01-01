import type { VoiceNoteEvent, VoiceNoteState } from './voice-note.types';

/** Events that make no sense in the current state are ignored. */
export function voiceNoteReducer(state: VoiceNoteState, event: VoiceNoteEvent): VoiceNoteState {
  switch (event.type) {
    case 'request':
      return state.status === 'idle' || state.status === 'error' ? { status: 'requesting' } : state;
    case 'grant':
      return state.status === 'requesting' ? { status: 'recording' } : state;
    case 'finish':
      return state.status === 'recording' ? { status: 'recorded', note: event.note } : state;
    case 'fail':
      return state.status === 'requesting' || state.status === 'recording'
        ? { status: 'error', reason: event.reason }
        : state;
    case 'reset':
      return { status: 'idle' };
    default:
      return state;
  }
}
