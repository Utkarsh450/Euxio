import { CircleAlert, CircleCheck } from 'lucide-react';
import { useId } from 'react';
import { PictureField } from './picture-field.component';
import { Problem } from './problem.component';
import type { useRequestForm } from './request-form.hook';
import { limits } from './requests.check';
import { requestsStyles as styles } from './requests.styles';
import { TextField } from './text-field.component';

const labels = {
  writing: 'Send request',
  preparing: 'Preparing the picture…',
  sending: 'Sending…',
  sent: 'Send request',
};

export function RequestForm({
  form,
  draft,
  picture,
  problems,
  step,
  failure,
  isLoggedIn,
  change,
  choose,
  submit,
}: ReturnType<typeof useRequestForm>) {
  const id = useId();
  return (
    <form
      ref={form}
      noValidate
      aria-label="Request a design"
      onSubmit={(event) => void submit(event)}
      className={styles.form}
    >
      <fieldset aria-labelledby={`${id}-design`} className={styles.group}>
        <h2 id={`${id}-design`} className={styles.groupTitle}>
          Your design
        </h2>
        <PictureField
          picture={picture}
          problem={problems.picture}
          busy={step === 'preparing'}
          onChoose={(file) => void choose(file)}
        />
        <div className={styles.pair}>
          <TextField
            name="title"
            label="Name"
            placeholder="Glass clock"
            value={draft.title}
            most={limits.title}
            problem={problems.title}
            onValueChange={(value) => change('title', value)}
          />
          <TextField
            name="url"
            label="Address"
            kind="address"
            placeholder="yourdesign.com"
            value={draft.url}
            problem={problems.url}
            onValueChange={(value) => change('url', value)}
          />
        </div>
        <TextField
          name="idea"
          label="What makes it special?"
          kind="lines"
          placeholder="A clock where the light moves with the time"
          value={draft.idea}
          most={limits.idea}
          problem={problems.idea}
          onValueChange={(value) => change('idea', value)}
        />
      </fieldset>
      <fieldset aria-labelledby={`${id}-maker`} className={styles.group}>
        <h2 id={`${id}-maker`} className={styles.groupTitle}>
          Who made it
        </h2>
        <div className={styles.pair}>
          <TextField
            name="maker"
            label="Your name or studio"
            placeholder="Ada Lovelace"
            autoComplete="name"
            value={draft.maker}
            most={limits.maker}
            problem={problems.maker}
            onValueChange={(value) => change('maker', value)}
          />
          <TextField
            name="makerUrl"
            label="Social link (optional)"
            kind="address"
            placeholder="x.com/yourname"
            value={draft.makerUrl}
            problem={problems.makerUrl}
            onValueChange={(value) => change('makerUrl', value)}
          />
        </div>
        <div>
          <label className={styles.consent}>
            <input
              type="checkbox"
              name="mayShow"
              checked={draft.mayShow}
              aria-invalid={problems.mayShow !== undefined}
              aria-describedby={problems.mayShow && `${id}-consent`}
              onChange={(event) => change('mayShow', event.target.checked)}
              className={styles.checkbox}
            />
            <span>
              I made this, or I may share it. This name and link can appear beside it on this
              website.
            </span>
          </label>
          <Problem id={`${id}-consent`} text={problems.mayShow} />
        </div>
      </fieldset>
      <div>
        <button
          type="submit"
          disabled={step === 'sending' || step === 'preparing'}
          className={`${styles.submit} ${styles.send}`}
        >
          {step === 'writing' && !isLoggedIn ? 'Log in and send' : labels[step]}
        </button>
        <p role="alert" className={styles.failure}>
          {failure && (
            <>
              <CircleAlert aria-hidden className={styles.problemIcon} />
              {failure}
            </>
          )}
        </p>
        <output className={styles.sent}>
          {step === 'sent' && (
            <>
              <CircleCheck aria-hidden className={styles.problemIcon} />
              Thank you. We’ll look at it, and you’ll see our answer below.
            </>
          )}
        </output>
      </div>
    </form>
  );
}
