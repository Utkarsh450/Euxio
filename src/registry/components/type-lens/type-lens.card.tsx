import { Check, CircleCheck, Copy, TriangleAlert } from 'lucide-react';
import { Action } from '@/registry/core/agent-action';
import { hexOf } from '@/registry/core/color';
import { useCopy } from '@/registry/core/copy';
import { cssOf, factsOf, familyName, gradeOf, type Reading } from './type-lens.logic';
import { typeLensStyles as styles } from './type-lens.styles';

const words = { idle: 'Copy CSS', copied: 'Copied', failed: 'Try again' } as const;

/** Everything about one text. */
export function Card({ name, reading }: { name: string; reading: Reading }) {
  const { state, copy } = useCopy();
  const { family, weight, color, ground } = reading;
  const grade = gradeOf(reading);
  return (
    <section aria-label={`Type of ${name}`} className={styles.card}>
      <div className={styles.head}>
        <span
          aria-hidden
          style={{ fontFamily: family, fontWeight: weight }}
          className={styles.sample}
        >
          Ag
        </span>
        <div className={styles.names}>
          <p aria-live="polite" className={styles.name}>
            {name}
          </p>
          <p className={styles.family}>{familyName(family)}</p>
        </div>
        <Action look="outline" onClick={() => void copy(cssOf(reading))}>
          {state === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span aria-live="polite">{words[state]}</span>
        </Action>
      </div>
      <dl className={styles.facts}>
        {factsOf(reading).map(({ label, value, note }) => (
          <div key={label}>
            <dt className={styles.label}>{label}</dt>
            <dd title={note} className={styles.value}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.foot}>
        <span aria-hidden className={styles.dots}>
          <span style={{ background: hexOf(color) }} />
          {ground && <span style={{ background: hexOf(ground) }} />}
        </span>
        {grade ? (
          <>
            <span className={styles.contrast}>Contrast {grade.ratio}</span>
            <span className={`${styles.grade} ${grade.passes ? styles.good : styles.bad}`}>
              {grade.passes ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}
              {grade.word}
            </span>
          </>
        ) : (
          <span className={styles.unknown}>On a picture, so contrast changes with the place</span>
        )}
      </div>
    </section>
  );
}
