/** The days of a month, and how many places are empty before the first. Weeks start on Monday. */
export function monthOf(year: number, month: number) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    empty: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: days }, (_, index) => index + 1),
    name: new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(first),
  };
}

export const toggled = (done: readonly number[], day: number) =>
  done.includes(day) ? done.filter((one) => one !== day) : [...done, day].toSorted((a, b) => a - b);
