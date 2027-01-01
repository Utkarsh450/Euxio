import { CircleAlert, File, RotateCw, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { sizeText } from './agent-composer.logic';
import { agentComposerStyles as styles } from './agent-composer.styles';
import type { ComposerAttachment } from './agent-composer.types';

interface FilesProps {
  attachments: readonly ComposerAttachment[];
  disabled: boolean;
  onRemove: ((id: string) => void) | undefined;
  onRetry: ((id: string) => void) | undefined;
  /** The button that had the focus is gone. */
  onLeave: () => void;
}

function noteOf({ status, progress = 0, size, error }: ComposerAttachment): string {
  if (status === 'failed') return error ?? 'Failed';
  if (status === 'running') return `Adding, ${Math.round(progress * 100)}%`;
  return size === undefined ? 'Added' : sizeText(size);
}

/** The files that go with the message. */
export function Files({ attachments, disabled, onRemove, onRetry, onLeave }: FilesProps) {
  const still = useReducedMotion() ?? false;
  const list = useRef<HTMLUListElement>(null);
  /** What people have to see: the file that failed, or else the newest one. */
  const wanted = (attachments.find(({ status }) => status === 'failed') ?? attachments.at(-1))?.id;
  const seen = useRef(wanted);

  useEffect(() => {
    if (seen.current === wanted) return;
    seen.current = wanted;
    const row = [...(list.current?.children ?? [])].find(
      (one) => one instanceof HTMLElement && one.dataset['file'] === wanted,
    );
    if (row instanceof HTMLElement) list.current?.scrollTo?.({ top: row.offsetTop - 8 });
  }, [wanted]);

  if (attachments.length === 0) return null;

  function remove(id: string, button: HTMLElement) {
    const rows = [...(button.closest('ul')?.querySelectorAll<HTMLElement>('[data-remove]') ?? [])];
    const at = rows.indexOf(button);
    const next = rows[at + 1] ?? rows[at - 1];
    if (next) next.focus({ preventScroll: true });
    else onLeave();
    onRemove?.(id);
  }

  return (
    <ul ref={list} aria-label="Files" className={styles.files}>
      <AnimatePresence initial={false}>
        {attachments.map((file) => (
          <motion.li
            key={file.id}
            data-file={file.id}
            layout={still ? false : 'position'}
            initial={{ opacity: 0, scale: still ? 1 : 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={still ? instant : spring}
            className={cn(styles.file, file.status === 'failed' && styles.fileFailed)}
          >
            {file.status === 'failed' ? (
              <CircleAlert aria-hidden className={cn(styles.fileIcon, styles.fileError)} />
            ) : (
              <File aria-hidden className={styles.fileIcon} />
            )}
            <span className={styles.fileWords}>
              <span title={file.name} className={styles.fileName}>
                {file.name}{' '}
              </span>
              <span className={cn(styles.fileNote, file.status === 'failed' && styles.fileError)}>
                {noteOf(file)}
              </span>
            </span>
            <span className={styles.fileTools}>
              {file.status === 'failed' && onRetry && (
                <button
                  type="button"
                  aria-label={`Retry ${file.name}`}
                  disabled={disabled}
                  onClick={() => {
                    onLeave();
                    onRetry(file.id);
                  }}
                  className={styles.fileTool}
                >
                  <RotateCw aria-hidden />
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  data-remove
                  aria-label={`Remove ${file.name}`}
                  disabled={disabled}
                  onClick={(event) => remove(file.id, event.currentTarget)}
                  className={styles.fileTool}
                >
                  <X aria-hidden />
                </button>
              )}
            </span>
            {file.status === 'running' && (
              <span aria-hidden className={styles.track}>
                <span
                  className={cn(styles.bar, 'block')}
                  style={{ transform: `scaleX(${file.progress ?? 0})` }}
                />
              </span>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
