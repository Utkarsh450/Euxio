import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { modelPickerStyles as styles } from './model-picker.styles';
import type { PickableModel } from './model-picker.types';

const steps = [1, 2, 3, 4, 5] as const;

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <span className={styles.meter}>
      {label}
      <span className="sr-only"> {value} of 5, </span>
      <span aria-hidden className={styles.bars}>
        {steps.map((step) => (
          <span key={step} className={cn(styles.bar, step <= value && styles.full)} />
        ))}
      </span>
    </span>
  );
}

interface ModelOptionProps {
  model: PickableModel;
  /** Shared by all, so they are one choice. */
  group: string;
  checked: boolean;
  onChoose: () => void;
}

/** A real radio button over the whole row: one tab stop, and the arrow keys work by themselves. */
export function ModelOption({ model, group, checked, onChoose }: ModelOptionProps) {
  const id = useId();
  const still = useReducedMotion() ?? false;
  const { name, text, speed, skill, price, locked } = model;
  return (
    <div className={styles.option}>
      {checked && (
        <motion.span
          aria-hidden
          layoutId={group}
          transition={still ? instant : spring}
          className={styles.frame}
        />
      )}
      <span className={cn(styles.words, locked && styles.locked)}>
        <span id={`${id}-name`} className={styles.name}>
          {name}
        </span>
        <span id={`${id}-text`} className={styles.text}>
          {locked ?? text}
        </span>
      </span>
      <span id={`${id}-facts`} className={cn(styles.facts, locked && styles.locked)}>
        <Meter label="Fast" value={speed} /> <Meter label="Clever" value={skill} />{' '}
        <span className={styles.price}>{price}</span>
      </span>
      <input
        type="radio"
        name={group}
        value={model.id}
        checked={checked}
        disabled={locked !== undefined}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-text ${id}-facts`}
        onChange={onChoose}
        className={styles.radio}
      />
    </div>
  );
}
