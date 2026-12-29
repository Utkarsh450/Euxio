import { CookieSettingsButton } from '@/modules/cookie-notice';
import { takesDesigns } from '@/shared/config/design-uploads';
import { kindPath } from '@/modules/showcase';
import { SeasonGround } from '@/modules/seasons';
import { SocialButtons } from './social-buttons.component';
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
      { label: 'Inspirational', to: '/inspirational' },
      ...(takesDesigns ? [{ label: 'Request a design', to: '/request' }] : []),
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
        note="Product names and logos belong to their owners."
      />
    </div>
  );
}
