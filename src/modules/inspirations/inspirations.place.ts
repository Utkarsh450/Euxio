const places: readonly (readonly [host: string, name: string])[] = [
  ['x.com', 'X'],
  ['twitter.com', 'X'],
  ['github.com', 'GitHub'],
  ['linkedin.com', 'LinkedIn'],
  ['instagram.com', 'Instagram'],
  ['dribbble.com', 'Dribbble'],
  ['behance.net', 'Behance'],
  ['youtube.com', 'YouTube'],
  ['threads.com', 'Threads'],
  ['bsky.app', 'Bluesky'],
];

/** What a link to someone says: the place we know, or just that it is theirs. */
export function placeLabel(address: string): string {
  const host = URL.canParse(address) ? new URL(address).hostname : '';
  const known = places.find(([name]) => host === name || host.endsWith(`.${name}`));
  return known ? `More on ${known[1]}` : 'Visit their site';
}
