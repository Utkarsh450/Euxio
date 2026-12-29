import { useEffect, useRef } from 'react';
import { CommandMenu } from './command-menu.component';
import { commandMenuStyles as styles } from './command-menu.styles';
import type { CommandDialogProps } from './command-menu.types';

/** The same menu on top of the page. Escape and a click beside it close it. */
export function CommandDialog({ open, onOpenChange, ...props }: CommandDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);

  return (
    // The browser closes a dialog with Escape itself. A click on the backdrop is extra.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- see above
    <dialog
      ref={dialog}
      aria-label={props.label ?? 'Commands'}
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
      className={styles.dialog}
    >
      {open && <CommandMenu {...props} />}
    </dialog>
  );
}
