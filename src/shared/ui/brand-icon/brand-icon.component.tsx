import { brandPaths } from './brand-icon.content';

interface BrandIconProps {
  name: keyof typeof brandPaths;
  className?: string;
}

/** Decorative: always put a text name beside it or on its parent. */
export function BrandIcon({ name, className }: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d={brandPaths[name]} />
    </svg>
  );
}
