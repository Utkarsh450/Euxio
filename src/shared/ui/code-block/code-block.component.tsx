import { useMemo, useState } from 'react';
import { codeBlockStyles as styles, tokenStyles } from './code-block.styles';
import { tokenLines } from './code-block.tokens';

/** Longer code starts folded. */
const FOLD_AFTER = 34;

/** Code in color, with line numbers. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  const lines = useMemo(() => tokenLines(code.trimEnd()), [code]);
  const [open, setOpen] = useState(false);
  const isFolded = !open && lines.length > FOLD_AFTER;
  return (
    <div className={styles.root}>
      <section
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it
        tabIndex={0}
        aria-label={label}
        className={`${styles.scroll} ${isFolded ? styles.folded : ''}`}
      >
        <pre className={styles.pre}>
          <code>
            {lines.map((tokens, line) => (
              // oxlint-disable-next-line react/no-array-index-key -- a line has nothing but its number
              <span key={line} className={styles.line}>
                {tokens.map(({ kind, text }, at) => (
                  // oxlint-disable-next-line react/no-array-index-key -- the pieces never move
                  <span key={at} className={tokenStyles[kind]}>
                    {text}
                  </span>
                ))}
              </span>
            ))}
          </code>
        </pre>
      </section>
      {isFolded && (
        <div className={styles.more}>
          <button type="button" onClick={() => setOpen(true)} className={styles.moreButton}>
            Show all {lines.length} lines
          </button>
        </div>
      )}
    </div>
  );
}
