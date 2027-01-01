import { ChevronDown, ChevronUp, X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';
import { useOpen } from '@/registry/core/open-state';
import { cn } from '@/registry/core/utils';
import { useAnnouncements } from './announcement-bar.hook';
import { announcementBarStyles as styles } from './announcement-bar.styles';
import type { Announcement, AnnouncementBarProps } from './announcement-bar.types';

function BarButton({
  label,
  Icon,
  onClick,
}: {
  label: string;
  Icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={styles.button}>
      <span className={styles.face}>
        <Icon aria-hidden className={styles.icon} />
      </span>
    </button>
  );
}

function Bar({
  messages,
  every,
  onClose,
}: {
  messages: readonly Announcement[];
  every: number;
  onClose: () => void;
}) {
  const { index, direction, still, runs, step, read } = useAnnouncements(messages.length, every);
  const message = messages[index];
  const away = still ? { opacity: 0 } : { opacity: 0, y: `${direction * 100}%` };
  return (
    <div
      // A finger never leaves again, so it must not stop the bar for good.
      onPointerEnter={(event) => event.pointerType !== 'touch' && read('pointer', true)}
      onPointerLeave={() => read('pointer', false)}
      onFocus={() => read('focus', true)}
      onBlur={() => read('focus', false)}
      className={styles.bar}
    >
      {messages.length > 1 && (
        <div className={styles.steps}>
          <BarButton label="Previous message" Icon={ChevronUp} onClick={() => step(-1)} />
          <BarButton label="Next message" Icon={ChevronDown} onClick={() => step(1)} />
        </div>
      )}
      {/* It must not talk by itself every few seconds, only when someone asked for the next one. */}
      <div aria-live={runs ? 'off' : 'polite'} className={styles.window}>
        <AnimatePresence initial={false} custom={direction}>
          {message && (
            <motion.p
              key={message.id}
              initial={away}
              animate={{ opacity: 1, y: 0 }}
              exit={still ? { opacity: 0 } : { opacity: 0, y: `${direction * -100}%` }}
              transition={still ? { duration: 0.15 } : spring}
              className={styles.line}
            >
              {message.text}
              {message.link && (
                <a href={message.link.href} className={styles.link}>
                  {message.link.label}
                </a>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="col-start-3">
        <BarButton label="Close" Icon={X} onClick={onClose} />
      </div>
    </div>
  );
}

/** News above the page. Closing folds it away, so the page moves up softly instead of jumping. */
export function AnnouncementBar({
  messages,
  every = 6,
  open: controlled,
  defaultOpen = true,
  onOpenChange,
  className,
  'aria-label': label = 'Announcements',
  ...props
}: AnnouncementBarProps) {
  const still = useReducedMotion() ?? false;
  const [open, change] = useOpen(controlled, defaultOpen, onOpenChange);
  return (
    <AnimatePresence initial={false}>
      {open && messages.length > 0 && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
          transition={still ? instant : spring}
          className="overflow-hidden"
        >
          <section {...props} aria-label={label} className={cn(styles.root, className)}>
            <Bar messages={messages} every={every} onClose={() => change(false)} />
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
