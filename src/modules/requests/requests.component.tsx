import { apiUrl, useAccountId } from '@/modules/account';
import { DesignPreview } from '@/modules/inspirations';
import { OwnRequests } from './own-requests.component';
import { useOwnRequests } from './own-requests.hook';
import { RequestForm } from './request-form.component';
import { useRequestForm } from './request-form.hook';
import { requestsStyles as styles } from './requests.styles';

/** Where people ask us to show their design, and see beside it how it will look. */
export function Requests() {
  const person = useAccountId();
  const own = useOwnRequests(person);
  const request = useRequestForm(own.reload);
  const { draft, picture } = request;

  return (
    <article className={styles.page}>
      <h1 className={styles.title}>Show your design here</h1>
      <p className={styles.lead}>
        A website, an app or a small detail you’re proud of. We look at each one ourselves, and the
        ones we approve appear under Inspirational.
      </p>
      {apiUrl ? (
        <div className={styles.columns}>
          <RequestForm {...request} />
          {/* It repeats the form, so there is nothing new to read out. */}
          <div aria-hidden className={styles.preview}>
            <p className={styles.previewTitle}>How it will look</p>
            <DesignPreview
              title={draft.title}
              idea={draft.idea}
              by={draft.maker}
              picture={picture?.preview ?? null}
            />
          </div>
        </div>
      ) : (
        <p className={styles.off}>
          Requests aren’t set up here. This copy of the website runs without its server.
        </p>
      )}
      {person && <OwnRequests {...own} />}
    </article>
  );
}
