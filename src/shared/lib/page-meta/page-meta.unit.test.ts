import { expect, it } from 'vitest';
import { siteConfig } from '@/shared/config/site.config';
import { pageMeta } from './page-meta';

const address = 'https://name.com';
const page = { title: 'Pricing', description: 'What it costs', path: '/pricing' };

it('describes a page for searches and for links people share', () => {
  const meta = pageMeta(page, address);
  expect(meta).toContainEqual({ title: `Pricing · ${siteConfig.name}` });
  expect(meta).toContainEqual({
    tagName: 'link',
    rel: 'canonical',
    href: 'https://name.com/pricing/',
  });
  expect(meta).toContainEqual({
    property: 'og:image',
    content: 'https://name.com/share/home.jpg',
  });
});

it('names no address before there is one', () => {
  expect(JSON.stringify(pageMeta({ ...page, parents: [] }, null))).not.toMatch(
    /canonical|og:url|og:image|schema\.org/,
  );
});

it('keeps personal pages out of searches', () => {
  const meta = pageMeta({ ...page, isPrivate: true }, address);
  expect(meta).toContainEqual({ name: 'robots', content: 'noindex' });
  expect(JSON.stringify(meta)).not.toContain('canonical');
});

it('says where a page belongs', () => {
  const parents = [{ name: 'Components', path: '/components' }];
  const text = JSON.stringify(pageMeta({ ...page, parents }, address));
  expect(text).toContain('"position":1,"name":"Components"');
  expect(text).toContain('"position":2,"name":"Pricing"');
});

it('uses only the name of the site on the home page', () => {
  expect(pageMeta({ description: '', path: '/' }, address)).toContainEqual({
    title: siteConfig.name,
  });
});
