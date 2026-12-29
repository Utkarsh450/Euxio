/* Adds what search engines and AI tools read to the finished website. Runs after the build. */
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import type { LibraryEntry } from '../packages/cli/src/library.types.ts';
import { topicOf, topics } from '../src/modules/showcase/showcase.topics.ts';
import { readSiteAddress } from '../src/shared/config/site-address.ts';
import { siteConfig } from '../src/shared/config/site.config.ts';
import { readPages } from './site-files/pages.ts';
import { writeOverview, writeRobots, writeSitemap } from './site-files/texts.ts';

const output = 'build/client';
const library = 'packages/cli/library';
// The same places where the build itself looks.
const site = readSiteAddress(loadEnv('production', process.cwd())['VITE_SITE_URL']);
const say = (text: string) => process.stdout.write(`${text}\n`);

const labels = new Map<string, string>(topics.map(({ value, label }) => [value, label]));
const index: LibraryEntry[] = JSON.parse(await readFile(`${library}/index.json`, 'utf8'));
const components = topics.flatMap(({ value }) =>
  index
    .filter(({ name }) => topicOf(name).topic === value)
    .map((entry) => ({ ...entry, topic: labels.get(value) ?? value })),
);

const guides = await readdir(`${library}/guides`);

await Promise.all([
  writeFile(`${output}/robots.txt`, writeRobots(site)),
  writeFile(
    `${output}/llms.txt`,
    writeOverview({
      site,
      siteName: siteConfig.name,
      packageName: siteConfig.packageName,
      components,
    }),
  ),
  ...guides.map((name) =>
    copyFile(path.join(library, 'guides', name), path.join(output, 'components', name)),
  ),
]);
if (site) {
  const pages = await readPages(output);
  await writeFile(`${output}/sitemap.xml`, writeSitemap(pages));
  say(`Listed ${pages.length} pages for search engines at ${site}`);
} else {
  say('No sitemap: set VITE_SITE_URL to the address of the website before you publish it');
}
