/** What has to answer on the live website, and what must be in the answer. */
export interface LivePage {
  path: string;
  type: string;
  includes: string;
}

export const livePages: readonly LivePage[] = [
  { path: '/', type: 'text/html', includes: 'ready to try' },
  { path: '/components/dock/', type: 'text/html', includes: 'Dock' },
  { path: '/pricing/', type: 'text/html', includes: '<h1' },
  { path: '/r/dock.json', type: 'application/json', includes: '"files"' },
  { path: '/llms.txt', type: 'text/plain', includes: 'dock' },
  { path: '/sitemap.xml', type: 'application/xml', includes: '/components/dock/' },
  // Through the website, so this also proves that the two are connected.
  { path: '/api/health/ready', type: 'application/json', includes: '"database":true' },
];
