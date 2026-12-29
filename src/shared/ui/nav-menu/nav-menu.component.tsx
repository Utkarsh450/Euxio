import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useNavMenu } from './nav-menu.hook';
import { navMenuStyles as styles } from './nav-menu.styles';
import type { NavMenuItem } from './nav-menu.types';

interface NavMenuProps {
  label: string;
  items: readonly NavMenuItem[];
}

/** A button that shows a short list of links, with a picture of the one you point at. */
export function NavMenu({ label, items }: NavMenuProps) {
  const id = useId();
  const [shown, setShown] = useState(0);
  const menu = useNavMenu();
  const hasPreviews = items.some(({ preview }) => preview);

  return (
    <div
      ref={menu.root}
      onPointerEnter={menu.onPointerEnter}
      onPointerLeave={menu.onPointerLeave}
      className={styles.root}
    >
      <button
        ref={menu.trigger}
        type="button"
        aria-expanded={menu.open}
        aria-controls={id}
        onClick={menu.press}
        className={styles.trigger}
      >
        {label}
        <ChevronDown aria-hidden className={styles.chevron} />
      </button>
      <div id={id} hidden={!menu.open} className={styles.panel}>
        <ul className={styles.list}>
          {items.map(({ label: name, description, to, badge, Icon }, index) => (
            <li key={name}>
              <Link
                to={to}
                onClick={menu.close}
                onPointerEnter={() => setShown(index)}
                onFocus={() => setShown(index)}
                className={styles.link}
              >
                {Icon && (
                  <span aria-hidden className={styles.tile}>
                    <Icon className="size-4.5" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className={styles.label}>
                    {name} {badge && <span className={styles.badge}>{badge}</span>}
                  </span>{' '}
                  <span className={styles.description}>{description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {hasPreviews && (
          <div aria-hidden className={styles.preview}>
            {items[shown]?.preview}
          </div>
        )}
      </div>
    </div>
  );
}
