import { X } from 'lucide-react';
import { Link } from 'react-router';
import { SiteMark } from '@/shared/ui/site-mark';
import { problems } from './account.config';
import { GoogleMark } from './google-mark.component';
import { useLoginDialog } from './login-dialog.hook';
import { loginDialogStyles as styles } from './login-dialog.styles';

const labels = {
  ready: 'Continue with Google',
  waiting: 'Continue in the Google window',
  entering: 'Logging you in…',
};

/** The login over the page people are on. Google itself opens in a small window. */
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
        <SiteMark className={styles.mark} />
        <h2 id="login-title" className={styles.title}>
          Log in or sign up
        </h2>
        <p id="login-text" className={styles.text}>
          Find your saved components on every device.
        </p>
        <button
          type="button"
          disabled={step === 'entering'}
          onClick={proceed}
          className={styles.google}
        >
          <GoogleMark className="size-5 shrink-0" />
          {problem === 'unavailable' ? 'Try again' : labels[step]}
        </button>
        <p role="alert" className={styles.problem}>
          {problem && problems[problem]}
        </p>
        <p className={styles.note}>
          We only get your name, email and picture.{' '}
          <Link to="/privacy" onClick={close} className={styles.link}>
            Privacy
          </Link>
        </p>
      </div>
    </dialog>
  );
}
