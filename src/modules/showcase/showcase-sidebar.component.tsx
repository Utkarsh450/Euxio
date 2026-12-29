import { Component, LayoutGrid, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { SeasonCap } from '@/modules/seasons';
import { useQueryLink } from '@/shared/lib/use-query-link';
import { defaultGroup, groups, type Tab } from './showcase.filter';
import { showcaseStyles as styles } from './showcase.styles';

const icons = { components: Component, blocks: LayoutGrid, inspirational: Sparkles } as const;

export function ShowcaseSidebar({ active }: { active: Tab }) {
  const linkTo = useQueryLink('show');

  return (
    <nav aria-label="Library" className={styles.sidebar}>
      {groups.map(({ value, label }) => {
        const Icon = icons[value];
        return (
          <Link
            key={value}
            to={linkTo(value === defaultGroup ? null : value)}
            preventScrollReset
            aria-current={value === active ? 'true' : undefined}
            className={styles.group}
          >
            <SeasonCap hidden={value !== active} />
            <Icon aria-hidden className={styles.groupIcon} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
