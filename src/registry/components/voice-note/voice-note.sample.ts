import type { VoiceCapture } from './voice-note.types';

const RATE = 8000;
const NOTES = [392, 494, 587, 740, 587, 494];

const loudnessAt = (seconds: number) =>
  0.25 + 0.75 * Math.abs(Math.sin(seconds * 5.2) * Math.cos(seconds * 1.7));

/** A short tune as a WAV file, so the demo works without a microphone. */
export function sampleTune(seconds: number): Blob {
  const count = Math.max(1, Math.floor(seconds * RATE));
  const view = new DataView(new ArrayBuffer(44 + count * 2));
  const text = (offset: number, value: string) =>
    Array.from(value).forEach((letter, i) => view.setUint8(offset + i, letter.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + count * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, count * 2, true);
  for (let i = 0; i < count; i += 1) {
    const time = i / RATE;
    const pitch = NOTES[Math.floor(time * 4) % NOTES.length] ?? 440;
    const fade = Math.exp(-(time * 4 - Math.floor(time * 4)) * 3);
    view.setInt16(44 + i * 2, Math.sin(2 * Math.PI * pitch * time) * fade * 7000, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}

export function captureSample(): Promise<VoiceCapture> {
  const startedAt = performance.now();
  const elapsed = () => (performance.now() - startedAt) / 1000;
  return Promise.resolve({
    readLevel: () => loudnessAt(elapsed()),
    stop: () => Promise.resolve(sampleTune(elapsed())),
    cancel: () => {},
  });
}
