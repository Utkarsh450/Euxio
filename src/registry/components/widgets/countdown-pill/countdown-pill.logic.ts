/** Null for the time means it is not known yet. */
export function stateOf(startsAt: number, now: number | null) {
  if (now === null) return { seconds: null, isOn: false, isSoon: false };
  const seconds = Math.max(0, Math.ceil((startsAt - now) / 1000));
  return { seconds, isOn: seconds === 0, isSoon: seconds > 0 && seconds <= 10 };
}
