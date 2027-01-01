import { Check, SquareTerminal, Terminal } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { InstallPrompt } from './install-prompt.component';
import { InstallTerminal } from './install-terminal.component';
import { installStyles as styles } from './install.styles';
import { tabForKey } from './install.tabs';
import type { InstallOption } from './install.types';

const icons = {
  terminal: <Terminal aria-hidden className={styles.tabIcon} />,
  claude: <BrandIcon name="claude" className={`${styles.tabIcon} text-[#d97757]`} />,
  cursor: <BrandIcon name="cursor" className={styles.tabIcon} />,
  codex: <SquareTerminal aria-hidden className={`${styles.tabIcon} text-link`} />,
};

interface InstallCommandProps {
  options: readonly InstallOption[];
  className?: string;
  /** Lies on the edge of the panel, for example snow. */
  children?: ReactNode;
}

export function InstallCommand({ options, className = '', children }: InstallCommandProps) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const option = options[index];
  if (!option) return null;

  return (
    <div className={`${styles.panel} ${className}`}>
      {children}
      <div role="tablist" aria-label="Ways to install" className={styles.tabs}>
        {options.map(({ value, label }, position) => (
          <button
            key={value}
            ref={(node) => {
              tabs.current[position] = node;
            }}
            type="button"
            role="tab"
            id={`${id}-${value}`}
            aria-selected={position === index}
            aria-controls={`${id}-panel`}
            tabIndex={position === index ? 0 : -1}
            onClick={() => setIndex(position)}
            onKeyDown={(event) => {
              const next = tabForKey(event.key, position, options.length);
              if (next === null) return;
              event.preventDefault();
              setIndex(next);
              tabs.current[next]?.focus();
            }}
            className={styles.tab}
          >
            {icons[value]}
            <span className={styles.tabName}>{label}</span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${option.value}`}
        className={styles.body}
      >
        {option.value === 'terminal' ? (
          <InstallTerminal command={option.text} />
        ) : (
          <InstallPrompt key={option.value} option={option} icon={icons[option.value]} />
        )}
        <ul aria-label="What it does" className={styles.results}>
          {option.results.map((text) => (
            <li key={text} className={styles.result}>
              <Check aria-hidden className={styles.check} />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
