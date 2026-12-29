import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { ExportIcon } from '@phosphor-icons/react/dist/csr/Export';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { leftText, sizeOf } from './file-transfer.logic';
import { fileTransferStyles as styles } from './file-transfer.styles';
import type { FileTransferProps } from './file-transfer.types';

export function FileTransfer({
  name,
  sent,
  total,
  speed,
  tone = 'ink',
  className,
  ...props
}: FileTransferProps) {
  const done = sent >= total;
  const { value, unit } = sizeOf(Math.min(sent, total));
  const rate = sizeOf(speed);
  const Icon = done ? CheckIcon : ExportIcon;
  const part = total > 0 ? Math.min(1, sent / total) : 0;
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`Sending ${name}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.row}>
        <span aria-hidden className={styles.icon}>
          <AnimatePresence initial={false}>
            <motion.span
              key={String(done)}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ y: -22, opacity: 0 }}
              className="absolute"
            >
              <Icon weight="bold" className="size-9" />
            </motion.span>
          </AnimatePresence>
        </span>
        <div className={styles.words}>
          <p className={styles.size}>
            {value} <span className={styles.unit}>{unit}</span>
          </p>
          <p className={styles.name}>{name}</p>
        </div>
        <p className={styles.right}>
          <span className={styles.speed}>{done ? 'Sent' : `${rate.value} ${rate.unit}/s`}</span>
          <br />
          <span className={styles.left}>{done ? 'All done' : leftText(total - sent, speed)}</span>
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={name}
        aria-valuenow={Math.round(part * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={styles.track}
      >
        <motion.div initial={false} animate={{ scaleX: part }} className={styles.bar} />
      </div>
    </Widget>
  );
}
