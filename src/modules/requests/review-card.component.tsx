import { useState } from 'react';
import { DesignPicture } from '@/modules/inspirations';
import { pictureUrl, videoUrl } from './requests.api';
import { requestsStyles as styles } from './requests.styles';
import type { WaitingRequest } from './requests.types';
import { TextField } from './text-field.component';

interface ReviewCardProps {
  request: WaitingRequest;
  /** Approves without a reason, declines with one. */
  onDecide: (reason?: string) => Promise<void>;
}

const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname : url);

/** The pressed button makes room for the field, so the keyboard goes on there. */
const focusField = (form: HTMLFormElement | null) => form?.querySelector('textarea')?.focus();

export function ReviewCard({ request, onDecide }: ReviewCardProps) {
  const { slug, title, url, idea, by, byUrl, hasVideo } = request;
  /** Null until the admin wants to decline. */
  const [reason, setReason] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function decide(why?: string) {
    if (why === '') {
      setProblem('Say why, because the person will read it.');
      return;
    }
    setBusy(true);
    await onDecide(why);
    setBusy(false);
  }

  return (
    <li className={styles.review}>
      <span className={styles.frame}>
        {hasVideo ? (
          <video
            controls
            loop
            muted
            playsInline
            preload="none"
            aria-label={`Sent for ${title}`}
            poster={pictureUrl(slug)}
            src={videoUrl(slug)}
            className={styles.video}
          />
        ) : (
          <DesignPicture src={pictureUrl(slug)} title={title} alt={`Sent for ${title}`} />
        )}
      </span>
      <div className={styles.reviewBody}>
        <p className="font-medium wrap-anywhere">{title}</p>
        {idea && <p className={styles.reason}>{idea}</p>}
        <p className={styles.reviewLinks}>
          {url && (
            <a
              href={url}
              title={url}
              target="_blank"
              rel="noreferrer nofollow ugc"
              className={styles.link}
            >
              {hostOf(url)}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {byUrl ? (
            <a
              href={byUrl}
              title={byUrl}
              target="_blank"
              rel="noreferrer nofollow ugc"
              className={styles.link}
            >
              By {by}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <span className="inline-flex min-h-11 items-center">By {by}</span>
          )}
        </p>
        {reason === null ? (
          <div className={styles.decisions}>
            <button
              type="button"
              disabled={busy}
              aria-label={`Decline ${title}`}
              onClick={() => setReason('')}
              className={styles.quiet}
            >
              Decline
            </button>
            <button
              type="button"
              disabled={busy}
              aria-label={`Approve ${title}`}
              onClick={() => void decide()}
              className={styles.submit}
            >
              Approve
            </button>
          </div>
        ) : (
          <form
            ref={focusField}
            noValidate
            aria-label={`Decline ${title}`}
            onSubmit={(event) => {
              event.preventDefault();
              void decide(reason.trim());
            }}
            className={styles.decline}
          >
            <TextField
              name="reason"
              label="Why not this time?"
              kind="lines"
              value={reason}
              most={300}
              problem={problem}
              onValueChange={(value) => {
                setReason(value);
                setProblem(undefined);
              }}
            />
            <div className={styles.decisions}>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setReason(null);
                  setProblem(undefined);
                }}
                className={styles.quiet}
              >
                Back
              </button>
              <button type="submit" disabled={busy} className={styles.submit}>
                Send answer
              </button>
            </div>
          </form>
        )}
      </div>
    </li>
  );
}
