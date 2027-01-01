import { pitchOf, sounds, type SoundName } from './sound.notes';
import { makeRoom, playVoice, type Room } from './sound.room';

/** Real things never sound exactly the same twice. */
const CHANCE = 0.03;
/** The same sound twice within this time would only be louder. */
const APART_MS = 40;

let enabled = false;
let context: AudioContext | null = null;
let room: Room | null = null;
const lastPlayed = new Map<SoundName, number>();

/** Starting the audio of a browser can stop the page for 200 ms. */
function ready() {
  context ??= new AudioContext();
  room ??= makeRoom(context);
  return { audio: context, room };
}

const signs = ['pointermove', 'pointerdown', 'keydown'] as const;
let waits = false;

function start() {
  if (!enabled) return;
  try {
    ready();
  } catch {
    // No audio here.
  }
}

function prepare() {
  waits = false;
  for (const sign of signs) window.removeEventListener(sign, prepare, true);
  if ('requestIdleCallback' in window) window.requestIdleCallback(start);
  else setTimeout(start, 200);
}

/** Gets the audio ready in a quiet moment once someone is there, so the first press never stutters. */
function prepareSoon() {
  if (waits || context || typeof window === 'undefined') return;
  waits = true;
  for (const sign of signs) {
    window.addEventListener(sign, prepare, { capture: true, passive: true });
  }
}

/** Sounds are off until you turn them on here, for every component at once. */
export function setSounds(on: boolean) {
  enabled = on;
  if (on) prepareSoon();
}

/** Only right after someone did something. Pages that make noise by themselves are a nuisance. */
function isWelcome(): boolean {
  if (typeof window === 'undefined' || document.hidden) return false;
  return !('userActivation' in navigator) || navigator.userActivation.isActive;
}

/** A higher `step` plays a higher note. Never throws: a component must work without its sound. */
export function playSound(name: SoundName, step = 0) {
  if (!enabled || !isWelcome()) return;
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -APART_MS) < APART_MS) return;
  lastPlayed.set(name, now);
  try {
    const { audio, room: place } = ready();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const pitch = pitchOf(step) * (1 + (Math.random() - 0.5) * CHANCE);
    for (const voice of sounds[name]) playVoice(place, voice, audio.currentTime, pitch);
  } catch {
    // No audio here.
  }
}
