import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { siteConfig } from '@/shared/config/site.config';
import { SiteMark } from '../site-mark';
import { siteFooterStyles as styles } from './site-footer.styles';

type FooterItem = { label: string; to: string } | { label: string; element: ReactNode };

export interface FooterGroup {
  title: string;
  items: readonly FooterItem[];
}

interface SiteFooterProps {
  groups: readonly FooterGroup[];
  /** Links to profiles elsewhere, under the description. */
  social?: ReactNode;
  note?: string;
}

export const footerLinkClass = styles.link;
export const footerSocialClass = styles.social;

export function SiteFooter({ groups, social, note }: SiteFooterProps) {
  return (
    <footer className={styles.root}>
      <div className={styles.inner}>
        <div>
          <Link to="/" className={styles.brand}>
            <SiteMark className={styles.mark} />
            {siteConfig.name}
          </Link>
          <p className={styles.description}>{siteConfig.description}</p>
          {social && <div className={styles.socials}>{social}</div>}
        </div>
        <nav aria-label="Footer" className={styles.nav}>
          {groups.map(({ title, items }) => (
            <div key={title}>
              <h2 className={styles.heading}>{title}</h2>
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.label}>
                    {'to' in item ? (
                      <Link to={item.to} className={styles.link}>
                        {item.label}
                      </Link>
                    ) : (
                      item.element
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      {note && <p className={styles.note}>{note}</p>}
    </footer>
  );
}
