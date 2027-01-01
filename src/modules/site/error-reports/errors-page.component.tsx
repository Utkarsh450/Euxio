import { AdminGate } from '@/modules/user/account';
import { ErrorsHead } from './errors-head.component';
import { ErrorsList, ErrorsSkeleton } from './errors-list.component';
import { errorReportsStyles as styles } from './error-reports.styles';

export function ErrorsPage() {
  return (
    <article className={styles.page}>
      <AdminGate title="Errors" head={<ErrorsHead />} skeleton={<ErrorsSkeleton />}>
        <ErrorsList />
      </AdminGate>
    </article>
  );
}
