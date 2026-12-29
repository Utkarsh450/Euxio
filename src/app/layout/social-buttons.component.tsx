import { siteConfig } from '@/shared/config/site.config';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { NoticeDialog } from '@/shared/ui/notice-dialog';

const turn =
  'transition-transform duration-300 ease-spring motion-safe:group-hover:-rotate-12' as const;

/** Our places elsewhere. X is a placeholder until the profile exists. */
export function SocialButtons({ className }: { className: string }) {
  return (
    <>
      <NoticeDialog
        title="We aren’t on X yet"
        message="The profile will open together with the library."
        label="X"
        triggerClassName={`group ${className}`}
      >
        <BrandIcon name="x" className={`size-4 ${turn}`} />
      </NoticeDialog>
      <a
        href={siteConfig.repository}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub (opens in a new tab)"
        className={`group ${className}`}
      >
        <BrandIcon name="github" className={`size-5 ${turn}`} />
      </a>
    </>
  );
}
