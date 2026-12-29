import { X } from 'lucide-react';
import { Link } from 'react-router';
import { siteConfig } from '@/shared/config/site.config';
import { PreviewPicture } from '@/shared/ui/preview-picture';
import { problems } from './account.config';
import { GoogleMark } from './google-mark.component';
import { useLoginDialog } from './login-dialog.hook';
import { loginDialogStyles as styles } from './login-dialog.styles';

const shown = ['ribbed-glass', 'standing-cards', 'kaleidoscope'] as const;
const labels = {
  ready: 'Continue with Google',
  waiting: 'Waiting for Google…',
  entering: 'Logging you in…',
};

/** The login in the middle of the page people are on. Google itself opens in a small window. */
export function LoginDialog() {
  const { ref, step, problem, proceed, close } = useLoginDialog();
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click; Escape already closes it
    <dialog
      ref={ref}
      aria-labelledby="login-title"
      aria-describedby="login-text"
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className={styles.dialog}
    >
      <div className={styles.card}>
        <button type="button" aria-label="Close" onClick={close} className={styles.close}>
          <X aria-hidden className="size-4.5" />
        </button>
        {/* From the library itself: this is what people come to keep. */}
        <div aria-hidden className={styles.shelf}>
          {shown.map((slug) => (
            <PreviewPicture key={slug} slug={slug} className={styles.picture} />
          ))}
        </div>
        <div className={styles.words}>
          <h2 id="login-title" className={styles.title}>
            Log in to {siteConfig.name}
          </h2>
          <p id="login-text" className={styles.text}>
            Save components and find them on every device. No account yet? This creates one.
          </p>
          <button
            type="button"
            disabled={step === 'entering'}
            onClick={proceed}
            className={styles.google}
          >
            <GoogleMark className="size-4.5 shrink-0" />
            {problem === 'unavailable' ? 'Try again' : labels[step]}
          </button>
          <p role="alert" className={styles.problem}>
            {problem && problems[problem]}
          </p>
          <p className={styles.note}>
            Google tells us your name, email and picture, nothing else.{' '}
            <Link to="/privacy" onClick={close} className={styles.link}>
              Privacy
            </Link>
          </p>
        </div>
      </div>
    </dialog>
  );
}
