import { Faq } from '@/modules/marketing/faq';
import { HomeHero } from '@/modules/marketing/home';
import { Install } from '@/modules/library/install';
import { Library } from '@/modules/marketing/library';
import { Showcase } from '@/modules/library/showcase';
import { SeasonFall } from '@/modules/marketing/seasons';
import { Workflow } from '@/modules/marketing/workflow';
import { siteConfig } from '@/shared/config/site.config';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () => pageMeta({ description: siteConfig.description, path: '/' });

export default function HomeRoute() {
  return (
    <>
      <HomeHero />
      <SeasonFall>
        <Showcase />
        <Library />
        <Workflow />
        <Install />
        <Faq />
      </SeasonFall>
    </>
  );
}
