import { Trash2, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { TextField } from '@/shared/ui/text-field';
import { limits, useDesignEditor } from './design-editor.hook';
import { designEditorStyles as styles } from './design-editor.styles';
import type { CommunityDesign } from './inspirations.types';

const focus = (button: HTMLButtonElement | null) => button?.focus();

interface DesignEditorProps {
  design: CommunityDesign;
  onClose: () => void;
}

/** Where an admin changes a design, or deletes it after a second question. */
export function DesignEditor({ design, onClose }: DesignEditorProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  // Closing it, instead of taking it away, brings the focus back to where it was.
  const close = () => dialog.current?.close();
  const editor = useDesignEditor(design, close);
  const { draft, problems, step, change } = editor;
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const isAsking = step === 'asking' || step === 'deleting';
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click; Escape already closes it
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className={styles.dialog}
    >
      <form noValidate onSubmit={(event) => void editor.submit(event)} className={styles.form}>
        <div className={styles.head}>
          <h2 id={`${id}-title`} className={styles.title}>
            Edit design
          </h2>
          <button type="button" aria-label="Close" onClick={close} className={styles.close}>
            <X aria-hidden className="size-4.5" />
          </button>
        </div>
        <TextField
          name="title"
          label="Name"
          value={draft.title}
          most={limits.title}
          problem={problems.title}
          onValueChange={(value) => change('title', value)}
        />
        <TextField
          name="by"
          label="Who made it"
          value={draft.by}
          most={limits.by}
          problem={problems.by}
          onValueChange={(value) => change('by', value)}
        />
        <TextField
          name="byUrl"
          label="Their social link (optional)"
          kind="address"
          value={draft.byUrl}
          problem={problems.byUrl}
          onValueChange={(value) => change('byUrl', value)}
        />
        <TextField
          name="url"
          label="Website (optional)"
          kind="address"
          value={draft.url}
          problem={problems.url}
          onValueChange={(value) => change('url', value)}
        />
        <TextField
          name="idea"
          label="Text below the name (optional)"
          kind="lines"
          value={draft.idea}
          most={limits.idea}
          problem={problems.idea}
          onValueChange={(value) => change('idea', value)}
        />
        <p role="alert" className={styles.failure}>
          {editor.failure}
        </p>
        {isAsking ? (
          <fieldset aria-describedby={`${id}-sure`} className={styles.sure}>
            <p id={`${id}-sure`} className={styles.question}>
              Delete “{design.title}” for good? Its picture, video, likes and views go too.
            </p>
            <div className={styles.actions}>
              <button ref={focus} type="button" onClick={editor.keep} className={styles.quiet}>
                Keep it
              </button>
              <button
                type="button"
                disabled={step === 'deleting'}
                onClick={() => void editor.remove()}
                className={styles.danger}
              >
                {step === 'deleting' ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </fieldset>
        ) : (
          <div className={styles.actions}>
            <button type="button" onClick={editor.ask} className={styles.quiet}>
              <Trash2 aria-hidden className="size-4" />
              Delete
            </button>
            <button type="submit" disabled={step === 'saving'} className={styles.save}>
              {step === 'saving' ? 'Saving…' : 'Save'}
            </button>
          </div>
        )}
      </form>
    </dialog>
  );
}
