import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { siteConfig } from '@/shared/config/site.config';
import { SiteMark } from '../site-mark';
import { siteHeaderStyles as styles } from './site-header.styles';

interface HeaderLink {
  label: string;
  to: string;
}

interface SiteHeaderProps {
  /** Shown before the links. */
  menu: ReactNode;
  links: readonly HeaderLink[];
  /** Short, true fact shown beside the links. */
  status: string;
  search: ReactNode;
  controls: ReactNode;
}

export function SiteHeader({ menu, links, status, search, controls }: SiteHeaderProps) {
  return (
    <header className={styles.root}>
      <div className={styles.inner}>
        <div className={styles.start}>
          <Link to="/" className={styles.brand}>
            <SiteMark className={styles.mark} />
            <span className={styles.brandName}>{siteConfig.name}</span>
          </Link>
          <nav aria-label="Main" className={styles.nav}>
            {menu}
            {links.map(({ label, to }) => (
              <Link key={to} to={to} className={styles.link}>
                {label}
              </Link>
            ))}
          </nav>
          <span className={styles.status}>
            <span aria-hidden className={styles.statusDot} />
            {status}
          </span>
        </div>
        <div className={styles.search}>{search}</div>
        <div className={styles.end}>{controls}</div>
      </div>
    </header>
  );
}
