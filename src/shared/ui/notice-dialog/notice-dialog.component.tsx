import { useId, useRef, type ReactNode } from 'react';
import { noticeDialogStyles as styles } from './notice-dialog.styles';

interface NoticeDialogProps {
  title: string;
  message: string;
  /** Accessible name, for buttons that only show an icon. */
  label?: string;
  triggerClassName: string;
  children: ReactNode;
}

/** A button that opens one short message. */
export function NoticeDialog({
  title,
  message,
  label,
  triggerClassName,
  children,
}: NoticeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className={triggerClassName}
      >
        {children}
      </button>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click; Escape already closes it */}
      <dialog
        ref={ref}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className={styles.dialog}
      >
        <h2 id={`${id}-title`} className={styles.title}>
          {title}
        </h2>
        <p id={`${id}-message`} className={styles.message}>
          {message}
        </p>
        <button type="button" onClick={() => ref.current?.close()} className={styles.close}>
          Got it
        </button>
      </dialog>
    </>
  );
}
