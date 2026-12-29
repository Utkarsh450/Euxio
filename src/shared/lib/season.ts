export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export const seasons = ['winter', 'spring', 'summer', 'autumn'] as const;

/** Each season has three months, and winter starts in December. */
export function seasonOf(date: Date): Season {
  return seasons[Math.floor(((date.getMonth() + 1) % 12) / 3)] ?? 'winter';
}

/** Reads `?season=autumn`, to look at another season while building the site. */
export const seasonIn = (search: string): Season | undefined =>
  seasons.find((season) => season === new URLSearchParams(search).get('season'));
