import { useSoundsSync } from './sounds.hook';

/** Applies the saved choice on every page, also where there is no switch. */
export function SoundSync() {
  useSoundsSync();
  return null;
}
