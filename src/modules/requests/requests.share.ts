import { siteConfig } from '@/shared/config/site.config';

/** Opens the list with this design on top. */
export const shareUrl = (slug: string, origin: string) =>
  `${origin}/inspirational/?${new URLSearchParams({ design: slug }).toString()}`;

/** A post on X that people can still change before they send it. */
export const postUrl = (slug: string, title: string, origin: string) =>
  `https://x.com/intent/post?${new URLSearchParams({
    text: `My design “${title}” is on ${siteConfig.name}`,
    url: shareUrl(slug, origin),
  }).toString()}`;
