import { Faq } from '@/modules/faq';
import { HomeHero } from '@/modules/home';
import { InspirationalTab } from '@/modules/inspirations';
import { Install } from '@/modules/install';
import { Library } from '@/modules/library';
import { Showcase } from '@/modules/showcase';
import { SeasonFall } from '@/modules/seasons';
import { Workflow } from '@/modules/workflow';
import { siteConfig } from '@/shared/config/site.config';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () => pageMeta({ description: siteConfig.description, path: '/' });

export default function HomeRoute() {
  return (
    <>
      <HomeHero />
      <SeasonFall>
        <Showcase inspirational={<InspirationalTab />} />
        <Library />
        <Workflow />
        <Install />
        <Faq />
      </SeasonFall>
    </>
  );
}
