import { apiUrl } from '@/modules/account';
import { DesignPreview } from '@/modules/inspirations';
import { RequestForm } from './request-form.component';
import { useRequestForm } from './request-form.hook';
import { takesDesigns } from '@/shared/config/design-uploads';
import { addressOf, isWebsite } from '@/shared/lib/address';
import { requestsStyles as styles } from './requests.styles';

/** Where people ask us to show their design, and see beside it how it will look. */
export function Requests() {
  const request = useRequestForm();
  const { draft, picture } = request;
  const profile = addressOf(draft.makerUrl);

  return (
    <article className={styles.page}>
      <h1 className={styles.title}>Show your design here</h1>
      <p className={styles.lead}>
        A website, an app or a small detail you’re proud of. We look at each one ourselves, and the
        ones we approve appear under Inspirational.
      </p>
      {apiUrl && takesDesigns ? (
        <div className={styles.columns}>
          <RequestForm {...request} />
          {/* It repeats the form, so there is nothing new to read out. */}
          <div aria-hidden className={styles.preview}>
            <p className={styles.previewTitle}>How it will look</p>
            <DesignPreview
              title={draft.title}
              by={draft.maker}
              link={isWebsite(profile) ? profile : null}
              picture={picture?.preview ?? null}
              video={picture?.video?.preview ?? null}
            />
          </div>
        </div>
      ) : (
        <p className={styles.off}>
          {apiUrl
            ? 'We don’t take designs at the moment.'
            : 'Requests aren’t set up here. This copy of the website runs without its server.'}
        </p>
      )}
    </article>
  );
}
