import { expect, it } from 'vitest';
import { addressIn } from './pages';
import { writeOverview, writeRobots, writeSitemap } from './texts';

it('reads the address of a page, unless it is private', () => {
  const link = '<link rel="canonical" href="https://name.com/pricing/"/>';
  expect(addressIn(link)).toBe('https://name.com/pricing/');
  expect(addressIn(`<meta name="robots" content="noindex"/>${link}`)).toBeNull();
  expect(addressIn('<title>Plain</title>')).toBeNull();
});

it('writes a sitemap that can be read', () => {
  expect(writeSitemap(['https://name.com/?a=1&b=2'])).toContain(
    '<loc>https://name.com/?a=1&amp;b=2</loc>',
  );
});

it('names the sitemap only when there is one', () => {
  expect(writeRobots('https://name.com')).toContain('Sitemap: https://name.com/sitemap.xml');
  expect(writeRobots(null)).not.toContain('Sitemap');
});

it('lists the components in the order they come, each under its category', () => {
  const one = { title: 'Dock', description: 'Icons', topic: 'Widgets' };
  const text = writeOverview({
    site: 'https://name.com',
    siteName: 'Ours',
    packageName: 'ours',
    components: [
      { ...one, name: 'agent-plan', title: 'Agent plan', topic: 'AI agents' },
      { ...one, name: 'dock' },
    ],
  });
  expect(text).toMatch(/^# Ours\n\n> 2 React components/);
  expect(text.indexOf('## AI agents')).toBeLessThan(text.indexOf('## Widgets'));
  expect(text).toContain('[Dock](https://name.com/components/dock.md): Icons');
});
