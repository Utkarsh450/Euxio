import {
  Check,
  ChevronRight,
  CircleAlert,
  FileMinus,
  FileOutput,
  FilePen,
  FilePlus,
  LoaderCircle,
  Undo2,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { AgentStatusMark, statusWords } from '@/registry/core/agent-status';
import { useContentHeight } from '@/registry/core/content-height';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { instant, spring } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { Counts } from './agent-diff.counts';
import { Lines } from './agent-diff.lines';
import { nameOf } from './agent-diff.logic';
import type { Patch } from './agent-diff.patch';
import { agentDiffStyles as styles } from './agent-diff.styles';
import type { DiffFile, DiffStatus } from './agent-diff.types';

const icons = {
  added: FilePlus,
  edited: FilePen,
  removed: FileMinus,
  renamed: FileOutput,
} as const;

interface FileProps {
  file: DiffFile;
  patch: Patch;
  open: boolean;
  /** The only file: the buttons of the card are its buttons. */
  alone: boolean;
  onToggle: () => void;
  onDecide: (status: DiffStatus) => void;
}

/** One file: closed a line, open what changed in it. */
export function File({ file, patch, open, alone, onToggle, onDecide }: FileProps) {
  const root = useRef<HTMLLIElement>(null);
  useKeepFocus(root);
  const { ref: content, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  const body = useId();
  /** Closed files are not drawn until somebody opens them, so many files cost nothing. */
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);
  const { status, change, pending = false, error } = file;
  const { name, place } = nameOf(file);
  const Icon = icons[change];

  useEffect(() => {
    const row = root.current;
    const list = row?.parentElement;
    // Its line stuck to the top while people read. It stays there when the rest folds away.
    if (!open && row && list && row.offsetTop < list.scrollTop)
      list.scrollTo({ top: row.offsetTop });
  }, [open]);

  return (
    <li ref={root} tabIndex={-1} data-file={file.id} aria-label={file.path} className={styles.file}>
      <div className={styles.fileHead}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={body}
          onClick={onToggle}
          className={styles.toggle}
        >
          <ChevronRight aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
          <Icon aria-hidden className={styles.fileIcon} />
          <span className={styles.words}>
            <span className={cn(styles.name, open && styles.whole)}>{name} </span>
            <span className={cn(styles.place, open && styles.whole)}>{place} </span>
          </span>
          <Counts added={patch.added} removed={patch.removed} />
        </button>
        {status === 'waiting' ? (
          !alone && <Answer name={name} pending={pending} onDecide={onDecide} />
        ) : (
          <div className={styles.tools}>
            <TextSwap id={status} className="flex">
              <AgentStatusMark status={status} className={styles.answer}>
                <span className={styles.answerWord}>{statusWords[status]}</span>
              </AgentStatusMark>
            </TextSwap>
            <button
              type="button"
              aria-label={`Undo for ${name}`}
              aria-disabled={pending}
              onClick={() => {
                if (!pending) onDecide('waiting');
              }}
              className={styles.tool}
            >
              <Undo2 aria-hidden />
            </button>
          </div>
        )}
      </div>
      {error && !pending && (
        <p className={styles.error}>
          <CircleAlert aria-hidden />
          <span className={styles.errorText}>{error}</span>
        </p>
      )}
      <motion.div
        id={body}
        inert={!open}
        initial={false}
        animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
        transition={still ? instant : spring}
        className={styles.clip}
      >
        <div ref={content}>{seen && <Lines patch={patch} change={change} />}</div>
      </motion.div>
    </li>
  );
}

interface AnswerProps {
  name: string;
  pending: boolean;
  onDecide: (status: DiffStatus) => void;
}

/** Yes or no to one file. */
function Answer({ name, pending, onDecide }: AnswerProps) {
  const [pressed, setPressed] = useState<DiffStatus>();
  const choices = [
    { status: 'rejected', verb: 'Reject', Icon: X },
    { status: 'approved', verb: 'Approve', Icon: Check },
  ] as const;
  return (
    <div className={styles.tools}>
      {choices.map(({ status, verb, Icon }) => (
        <button
          key={status}
          type="button"
          aria-label={`${verb} ${name}`}
          aria-disabled={pending}
          onClick={() => {
            if (pending) return;
            setPressed(status);
            onDecide(status);
          }}
          className={styles.tool}
        >
          {pending && pressed === status ? (
            <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
          ) : (
            <Icon aria-hidden />
          )}
        </button>
      ))}
    </div>
  );
}
