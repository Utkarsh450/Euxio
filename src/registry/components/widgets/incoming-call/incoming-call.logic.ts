export type CallState = 'ringing' | 'talking' | 'ended';

export function lineOf(state: CallState, kind: string, time: string): string {
  if (state === 'ringing') return kind;
  return state === 'talking' ? time : 'Call ended';
}
