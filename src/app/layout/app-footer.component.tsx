import { CookieSettingsButton } from '@/modules/site/cookie-notice';
import { kindPath } from '@/modules/library/showcase';
import { SeasonGround } from '@/modules/marketing/seasons';
import { SocialButtons } from './social-buttons.component';
import { author } from '@/shared/config/author.config';
import { AuthorCard } from '@/shared/ui/author-card';
import { footerLinkClass, footerSocialClass, SiteFooter } from '@/shared/ui/site-footer';

const groups = [
  {
    title: 'Site',
    items: [
      { label: 'Home', to: '/' },
      { label: 'Components', to: '/components' },
      { label: 'Blocks', to: kindPath('blocks') },
      { label: 'Widgets', to: kindPath('widgets') },
      { label: 'Pricing', to: '/pricing' },
    ],
  },
  {
    title: 'Learn',
    items: [
      { label: 'Introduction', to: '/introduction' },
      { label: 'Installation', to: '/installation' },
      { label: 'Questions', to: '/#questions' },
      { label: 'MCP', to: '/mcp' },
    ],
  },
  {
    title: 'Legal',
    items: [
      { label: 'Privacy', to: '/privacy' },
      {
        label: 'Cookie settings',
        element: <CookieSettingsButton className={footerLinkClass} />,
      },
    ],
  },
];

export function AppFooter() {
  return (
    <div className="relative overflow-x-clip">
      <SeasonGround />
      <SiteFooter
        groups={groups}
        social={<SocialButtons className={footerSocialClass} />}
        author={<AuthorCard {...author} />}
        note="Product names and logos belong to their owners."
      />
    </div>
  );
}
