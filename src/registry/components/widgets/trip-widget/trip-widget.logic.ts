/** Meters below a kilometer, then kilometers with one decimal. */
export function distanceOf(meters: number) {
  return meters < 1000
    ? { text: String(Math.round(meters)), unit: 'm' }
    : { text: (meters / 1000).toFixed(1), unit: 'km' };
}
