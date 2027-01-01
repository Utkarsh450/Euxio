import type { Hit, Tone, Voice } from './sound.notes';

const VOLUME = 0.2;
/** How much of the sound comes back from the walls. */
const ROOM = 0.16;
/** From silence to loud. Any faster and it crackles. */
const ATTACK = 0.003;
const SILENT = 0.0001;

/** Where every sound goes through: soft on top, never loud, and in a small room. */
export interface Room {
  audio: BaseAudioContext;
  entrance: AudioNode;
  hiss: AudioBuffer;
}

function noiseOf(audio: BaseAudioContext, seconds: number, loudAt: (part: number) => number) {
  const length = Math.ceil(audio.sampleRate * seconds);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let at = 0; at < length; at += 1) {
    samples[at] = (Math.random() * 2 - 1) * loudAt(at / length);
  }
  return buffer;
}

export function makeRoom(audio: BaseAudioContext): Room {
  const entrance = audio.createGain();
  entrance.gain.value = VOLUME;
  const soft = audio.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 7200;
  // Many sounds at once become one fuller sound, not a louder one.
  const limit = audio.createDynamicsCompressor();
  limit.threshold.value = -20;
  limit.ratio.value = 6;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  const walls = audio.createConvolver();
  walls.buffer = noiseOf(audio, 0.24, (part) => (1 - part) ** 4);
  const echo = audio.createGain();
  echo.gain.value = ROOM;
  entrance.connect(soft);
  soft.connect(limit);
  soft.connect(walls);
  walls.connect(echo);
  echo.connect(limit);
  limit.connect(audio.destination);
  return { audio, entrance, hiss: noiseOf(audio, 0.5, () => 1) };
}

/** Loud at once, then it dies away like anything that was struck. */
function envelope(
  { audio, entrance }: Room,
  { lasts, volume = 1, rises = Math.min(ATTACK, lasts / 3) }: Voice,
  begins: number,
) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(SILENT, begins);
  gain.gain.exponentialRampToValueAtTime(volume, begins + rises);
  gain.gain.exponentialRampToValueAtTime(SILENT, begins + lasts);
  gain.connect(entrance);
  return gain;
}

function playTone(room: Room, tone: Tone, begins: number, pitch: number) {
  const { from, to = from, lasts, wave = 'sine' } = tone;
  const oscillator = room.audio.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from * pitch, begins);
  // Most of the way at the start, as with a drop of water.
  oscillator.frequency.exponentialRampToValueAtTime(to * pitch, begins + lasts * 0.7);
  oscillator.connect(envelope(room, tone, begins));
  oscillator.start(begins);
  oscillator.stop(begins + lasts + 0.02);
}

function playHit(room: Room, hit: Hit, begins: number, pitch: number) {
  const { noise, to = noise, lasts } = hit;
  const grain = room.audio.createBufferSource();
  grain.buffer = room.hiss;
  const band = room.audio.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.1;
  band.frequency.setValueAtTime(noise * pitch, begins);
  band.frequency.exponentialRampToValueAtTime(to * pitch, begins + lasts);
  grain.connect(band);
  band.connect(envelope(room, hit, begins));
  // Never the same grain twice.
  grain.start(begins, Math.random() * 0.1, lasts + 0.02);
}

export function playVoice(room: Room, voice: Voice, begins: number, pitch: number) {
  const starts = begins + (voice.at ?? 0);
  if ('noise' in voice) playHit(room, voice, starts, pitch);
  else playTone(room, voice, starts, pitch);
}
