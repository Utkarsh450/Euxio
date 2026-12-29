import { X } from 'lucide-react';
import { problems } from './account.config';
import { useAccountStore } from './account.store';
import { accountStyles as styles } from './account.styles';

/** Says what went wrong. The login dialog covers this, so it says it itself. */
export function AccountMessage() {
  const problem = useAccountStore((state) => (state.loginOpen ? null : state.problem));
  const setProblem = useAccountStore((state) => state.setProblem);
  return (
    <div role="alert">
      {problem && (
        <div className={styles.message}>
          {problems[problem]}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setProblem(null)}
            className={styles.close}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
