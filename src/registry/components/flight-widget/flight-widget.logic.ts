export function arrivalText(progress: number, minutes: number): string {
  const left = Math.ceil(minutes * (1 - Math.min(1, Math.max(0, progress))));
  if (left === 0) return 'Landed';
  return left < 60 ? `${left} min` : `${Math.floor(left / 60)} h ${left % 60} min`;
}
