import { ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router';
import { problems } from './account.config';
import { GoogleMark } from './google-mark.component';
import { useLoginDialog } from './login-dialog.hook';
import { loginDialogStyles as styles } from './login-dialog.styles';
import { LoginSky } from './login-sky.component';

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
      <div className={styles.frame}>
        <div className={styles.card}>
          <LoginSky />
          <button type="button" aria-label="Close" onClick={close} className={styles.close}>
            <X aria-hidden className="size-4" />
          </button>
          <div className={styles.content}>
            <h2 id="login-title" className={styles.title}>
              Log in or sign up
            </h2>
            <p id="login-text" className={styles.text}>
              Find your saved components on every device.
            </p>
            <p className={styles.note}>
              <ShieldCheck aria-hidden className={styles.noteIcon} />
              <span>
                We only get your name, email and picture.{' '}
                <Link to="/privacy" onClick={close} className={styles.link}>
                  Privacy
                </Link>
              </span>
            </p>
            <p role="alert" className={styles.problem}>
              {problem && problems[problem]}
            </p>
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={close} className={styles.later}>
              Maybe later
            </button>
            <button
              type="button"
              disabled={step === 'entering'}
              onClick={proceed}
              className={styles.google}
            >
              <GoogleMark className="size-4.5 shrink-0" />
              {problem === 'unavailable' ? 'Try again' : labels[step]}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
