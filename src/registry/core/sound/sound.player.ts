import { pitchOf, sounds, type SoundName, type Tone } from './sound.notes';

const VOLUME = 0.12;
/** The same sound twice within this time would only be louder. */
const APART_MS = 40;

let enabled = false;
let context: AudioContext | null = null;
const lastPlayed = new Map<SoundName, number>();

/** Sounds are off until you turn them on here, for every component at once. */
export function setSounds(on: boolean) {
  enabled = on;
}

/** Only right after someone did something. Pages that make noise by themselves are a nuisance. */
function isWelcome(): boolean {
  if (typeof window === 'undefined' || document.hidden) return false;
  return !('userActivation' in navigator) || navigator.userActivation.isActive;
}

function playTone(audio: AudioContext, tone: Tone, pitch: number) {
  const { from, to = from, at = 0, lasts, volume = 1 } = tone;
  const start = audio.currentTime + at;
  const end = start + lasts;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.setValueAtTime(from * pitch, start);
  oscillator.frequency.exponentialRampToValueAtTime(to * pitch, end);
  // Rises and falls, because a sudden edge clicks.
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume * VOLUME, start + Math.min(0.012, lasts / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

/** A higher `step` plays a higher note. Never throws: a component must work without its sound. */
export function playSound(name: SoundName, step = 0) {
  if (!enabled || !isWelcome()) return;
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -APART_MS) < APART_MS) return;
  lastPlayed.set(name, now);
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume().catch(() => {});
    for (const tone of sounds[name]) playTone(context, tone, pitchOf(step));
  } catch {
    // No audio here.
  }
}
