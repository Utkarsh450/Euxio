import { cn } from '@/registry/core/utils';
import { codeParts } from './code.parts';

const styles = {
  root: 'overflow-auto rounded-lg bg-muted px-3 py-2.5 font-mono text-xs leading-5 whitespace-pre-wrap wrap-anywhere outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  plain: '',
  key: 'text-[#33579f] dark:text-[#b8ccf8]',
  string: 'text-emerald-800 dark:text-emerald-300',
  number: 'text-violet-700 dark:text-violet-300',
} as const;

/** Code in a box. Give it a maximum height, and it scrolls, also with the keyboard. */
export function Code({ children, className }: { children: string; className?: string }) {
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it
    <pre tabIndex={0} className={cn(styles.root, className)}>
      {codeParts(children).map(({ text, kind }, at) => (
        // oxlint-disable-next-line react/no-array-index-key -- the parts have no other identity
        <span key={at} className={styles[kind]}>
          {text}
        </span>
      ))}
    </pre>
  );
}
