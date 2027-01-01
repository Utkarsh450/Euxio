import { Check, LoaderCircle, X } from 'lucide-react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, shake, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { cleanCode } from './discount-field.code';
import { discountFieldStyles as styles } from './discount-field.styles';
import type { DiscountFieldProps } from './discount-field.types';

/** A discount code for checkouts. The field turns into the discount once it is accepted. */
export function DiscountField({
  discount,
  onApply,
  onRemove,
  label = 'Discount code',
  className,
  ...props
}: DiscountFieldProps) {
  const [text, setText] = useState('');
  const { status, error, run, reset } = useAsyncAction();
  const [field, animateField] = useAnimate<HTMLFormElement>();
  const input = useRef<HTMLInputElement>(null);
  const remove = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const messageId = useId();
  const reducedMotion = useReducedMotion();
  const pending = status === 'pending';
  const applied = discount !== null;

  // The field and the discount replace each other, so hand the focus over.
  useEffect(() => {
    if (moveFocus.current) (applied ? remove : input).current?.focus();
    moveFocus.current = false;
  }, [applied]);

  async function apply() {
    const code = cleanCode(text);
    if (pending) return;
    if (!code) {
      input.current?.focus();
      return;
    }
    moveFocus.current = true;
    const { ok } = await run((signal) => onApply(code, { signal }));
    if (ok) {
      setText('');
      return;
    }
    moveFocus.current = false;
    if (!field.current) return;
    input.current?.focus();
    if (!reducedMotion) void animateField(field.current, { x: shake.x }, shake.transition);
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      {discount ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reducedMotion ? instant : spring}
          className={styles.applied}
        >
          <Check aria-hidden className={styles.check} />
          <span className={styles.code}>{discount.code}</span>
          <span className={styles.label}>{discount.label}</span>
          <button
            ref={remove}
            type="button"
            aria-label={`Remove ${discount.code}`}
            onClick={() => {
              moveFocus.current = true;
              reset();
              onRemove();
            }}
            className={styles.remove}
          >
            <X aria-hidden className={styles.icon} />
          </button>
        </motion.div>
      ) : (
        <form
          ref={field}
          noValidate
          className={cn(styles.field, error && styles.invalid)}
          onSubmit={(event) => {
            event.preventDefault();
            void apply();
          }}
        >
          <input
            ref={input}
            value={text}
            readOnly={pending}
            placeholder={label}
            aria-label={label}
            aria-invalid={error !== null}
            aria-describedby={messageId}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(event) => {
              setText(event.target.value);
              if (error) reset();
            }}
            className={styles.input}
          />
          <button
            type="submit"
            aria-label={pending ? 'Checking' : 'Apply'}
            aria-disabled={pending}
            className={styles.apply}
          >
            {pending ? <LoaderCircle aria-hidden className={styles.spinner} /> : 'Apply'}
          </button>
        </form>
      )}
      <p id={messageId} aria-live="polite" className={styles.message}>
        {error}
        {discount && <span className="sr-only">{`${discount.label} applied`}</span>}
      </p>
    </div>
  );
}
