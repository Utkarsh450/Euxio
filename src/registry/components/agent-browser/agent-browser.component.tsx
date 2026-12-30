import { Lock } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import type { CSSProperties } from 'react';
import { Action } from '@/registry/core/agent-action';
import { PixelMark } from '@/registry/core/pixel-mark';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { BrowserPointer } from './agent-browser.pointer';
import { agentBrowserStyles as styles } from './agent-browser.styles';
import type { AgentBrowserProps } from './agent-browser.types';

/** The page an agent works on. While it has the page, nobody can click in it by accident. */
export function AgentBrowser({
  agent,
  address,
  children,
  pointer,
  action,
  control,
  onControlChange,
  color = '#4873cd',
  className,
  style,
  ...props
}: AgentBrowserProps) {
  const isAgent = control === 'agent';
  const words = isAgent ? action : 'You have the page. The agent waits.';
  return (
    <section
      aria-label={`${agent}’s browser`}
      {...props}
      style={{ '--pointer': color, ...style } as CSSProperties}
      className={cn(styles.root, className)}
    >
      <div className={styles.bar}>
        <p className={styles.address}>
          <Lock aria-hidden className="size-3 shrink-0" />
          <span className="truncate">{address}</span>
        </p>
      </div>
      <div className={styles.page}>
        <div inert={isAgent}>{children}</div>
        <div aria-hidden style={{ opacity: isAgent ? 1 : 0 }} className={styles.rim} />
        <AnimatePresence>
          {isAgent && pointer && <BrowserPointer agent={agent} pointer={pointer} />}
        </AnimatePresence>
      </div>
      <div className={styles.foot}>
        <PixelMark activity={isAgent ? 'searching' : 'waiting'} />
        <TextSwap id={words} className={styles.action}>
          {words}
        </TextSwap>
        <Action
          look={isAgent ? 'outline' : 'approve'}
          onClick={() => onControlChange(isAgent ? 'person' : 'agent')}
        >
          {isAgent ? 'Take over' : 'Give back'}
        </Action>
      </div>
      <output className="sr-only">{words}</output>
    </section>
  );
}
