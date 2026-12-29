import type { MetaDescriptor } from 'react-router';
import { readSiteAddress } from '@/shared/config/site-address';
import { siteConfig } from '@/shared/config/site.config';

export interface PageInfo {
  /** Left out on the home page, which has only the name of the site. */
  title?: string;
  description: string;
  /** The address inside the website, for example `/pricing`. */
  path: string;
  /** A picture in `public/share`, for links people send each other. */
  picture?: string;
  /** The same page as Markdown, for AI tools. */
  markdown?: string;
  /** For pages about one person, which nobody should find in a search. */
  isPrivate?: boolean;
  /** The pages above this one, from the top. */
  parents?: readonly { name: string; path: string }[];
}

/** Hosts answer a page at the address with the slash, so that is its one true address. */
export const canonicalPath = (path: string) => (path.endsWith('/') ? path : `${path}/`);

function breadcrumbs(address: string, { title, path, parents = [] }: PageInfo) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [...parents, { name: title, path }].map((page, at) => ({
      '@type': 'ListItem',
      position: at + 1,
      name: page.name,
      item: `${address}${canonicalPath(page.path)}`,
    })),
  };
}

/** What search engines, chats and social sites read about a page. */
export function pageMeta(
  page: PageInfo,
  address = readSiteAddress(import.meta.env.VITE_SITE_URL),
): MetaDescriptor[] {
  const { title, description, path, picture = 'home', isPrivate = false, parents, markdown } = page;
  const base: MetaDescriptor[] = [
    { title: title ? `${title} · ${siteConfig.name}` : siteConfig.name },
    { name: 'description', content: description },
  ];
  if (isPrivate) return [...base, { name: 'robots', content: 'noindex' }];
  return [
    ...base,
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: siteConfig.name },
    { property: 'og:title', content: title ?? siteConfig.name },
    { property: 'og:description', content: description },
    { name: 'twitter:card', content: 'summary_large_image' },
    ...(markdown
      ? [{ tagName: 'link', rel: 'alternate', type: 'text/markdown', href: markdown }]
      : []),
    // These three only work with a whole address.
    ...(address
      ? [
          { tagName: 'link', rel: 'canonical', href: `${address}${canonicalPath(path)}` },
          { property: 'og:url', content: `${address}${canonicalPath(path)}` },
          { property: 'og:image', content: `${address}/share/${picture}.jpg` },
          { property: 'og:image:width', content: '1200' },
          { property: 'og:image:height', content: '630' },
        ]
      : []),
    ...(address && parents ? [{ 'script:ld+json': breadcrumbs(address, page) }] : []),
  ];
}
