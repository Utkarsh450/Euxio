import { near } from '@/registry/core/stage-loop';
import type { OrbState } from './agent-orb.types';

/** How much of each shape is in the orb right now. They always mix, so a change never jumps. */
export interface OrbMix {
  listen: number;
  think: number;
  speak: number;
  done: number;
}

export const atRest: OrbMix = { listen: 0, think: 0, speak: 0, done: 0 };

const goals: Readonly<Record<OrbState, OrbMix>> = {
  idle: atRest,
  listening: { ...atRest, listen: 1 },
  thinking: { ...atRest, think: 1 },
  speaking: { ...atRest, speak: 1 },
  done: { ...atRest, done: 1 },
};
export const goalOf = (state: OrbState): OrbMix => goals[state];

/** How fast it turns in each state, in radians a second. */
const turns: Readonly<Record<OrbState, number>> = {
  idle: 0.22,
  listening: 0.3,
  thinking: 1.15,
  speaking: 0.34,
  done: 0,
};
export const turnOf = (state: OrbState) => turns[state];

export function stepMix(mix: OrbMix, state: OrbState, seconds: number): OrbMix {
  const goal = goalOf(state);
  // Work that is done comes together quickly. Everything else takes its time.
  const rate = state === 'done' ? 5.2 : 3.6;
  return {
    listen: near(mix.listen, goal.listen, seconds, rate),
    think: near(mix.think, goal.think, seconds, rate),
    speak: near(mix.speak, goal.speak, seconds, rate),
    done: near(mix.done, goal.done, seconds, rate),
  };
}

/** A voice rises at once and fades slowly, or the orb would tremble. */
export const followLevel = (now: number, heard: number, seconds: number) => {
  const goal = Math.max(0, Math.min(1, Number.isFinite(heard) ? heard : 0));
  return near(now, goal, seconds, goal > now ? 22 : 7);
};
