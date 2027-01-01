export const DAY = 1440;

/** How high the sun is: 1 at noon, 0 at the horizon, and below 0 at night. */
export function sunHeight(minutes: number, sunrise: number, sunset: number): number {
  const day = sunset - sunrise;
  if (minutes >= sunrise && minutes <= sunset) {
    return Math.sin(((minutes - sunrise) / day) * Math.PI);
  }
  const since = (minutes - sunset + DAY) % DAY;
  // As steep at the horizon as the day is, so the line runs through it without a corner.
  const deep = (DAY - day) / day;
  return -Math.sin((since / (DAY - day)) * Math.PI) * deep;
}

export const timeText = (minutes: number) => {
  const whole = Math.round(minutes) % DAY;
  const hour = Math.floor(whole / 60);
  return `${hour % 12 || 12}:${String(whole % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};

function lengthText(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), Math.round(minutes % 60)];
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** What people want to know about a time: how long the light, or the dark, still lasts. */
export function lightText(minutes: number, sunrise: number, sunset: number): string {
  if (minutes >= sunrise && minutes < sunset)
    return `${lengthText(sunset - minutes)} of light left`;
  return `${lengthText((sunrise - minutes + DAY) % DAY)} until sunrise`;
}
