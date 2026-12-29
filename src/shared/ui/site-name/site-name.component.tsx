import { siteConfig } from '@/shared/config/site.config';

/** Our logo is the name itself, large and tight. The place it stands in sets the size. */
export function SiteName({ className = '' }: { className?: string }) {
  return (
    <span className={`font-semibold tracking-[-0.045em] whitespace-nowrap ${className}`}>
      {siteConfig.name}
    </span>
  );
}
