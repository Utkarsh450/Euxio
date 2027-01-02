import { Check, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, type CSSProperties } from 'react';
import { spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { colorAt } from './swarm-select.engine';
import { useSwarmSelect } from './swarm-select.hook';
import { swarmSelectStyles as styles } from './swarm-select.styles';
import type { SwarmSelectProps } from './swarm-select.types';

const hue = (color: string): CSSProperties & Record<'--hue', string> => ({ '--hue': color });

/** Choose one of a few. Thousands of sparks build the list, and carry your choice into the button. */
export function SwarmSelect({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Choose',
  name,
  disabled = false,
  className,
  ...props
}: SwarmSelectProps) {
  const id = useId();
  const select = useSwarmSelect({ options, value, defaultValue, onValueChange });
  const { isOpen, active, chosen, now } = select;
  const option = options[chosen];
  return (
    <div {...props} ref={select.root} className={cn(styles.root, className)}>
      <button
        type="button"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A native select cannot look like this.
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
        aria-labelledby={`${id}-name ${id}-value`}
        disabled={disabled}
        onClick={() => (isOpen ? select.hide() : select.show())}
        onKeyDown={select.onKeyDown}
        className={styles.trigger}
      >
        <span
          aria-hidden
          data-door=""
          style={hue(option ? colorAt(options, chosen) : '#9a9aa0')}
          className={cn(styles.planet, styles.door)}
        />
        <span id={`${id}-name`} className={styles.name}>
          {label}
        </span>
        <motion.span
          key={now ?? ''}
          id={`${id}-value`}
          initial={{ opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.35, delay: now === defaultValue ? 0 : 0.62 }}
          className={styles.value}
        >
          {option?.label ?? placeholder}
        </motion.span>
        <ChevronDown aria-hidden className={cn(styles.arrow, isOpen && styles.arrowOpen)} />
      </button>
      <div
        id={`${id}-list`}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The same.
        role="listbox"
        aria-label={label}
        onPointerDown={(event) => event.preventDefault()}
        className={cn(styles.list, !isOpen && styles.closed)}
      >
        {options.map((one, index) => (
          // The button keeps the focus, and has the keys.
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
          <div
            key={one.value}
            id={`${id}-${index}`}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- An option tag only works in a native select.
            role="option"
            aria-selected={index === chosen}
            onPointerMove={() => select.setActive(index)}
            onClick={() => select.choose(index)}
            style={hue(colorAt(options, index))}
            className={styles.option}
          >
            {index === active && (
              <motion.span
                aria-hidden
                layoutId={`${id}-active`}
                transition={spring}
                className={styles.active}
              />
            )}
            <span
              aria-hidden
              className={cn(
                styles.planet,
                'relative',
                styles.small,
                index === active && styles.grown,
              )}
            />
            <span className={styles.label}>{one.label}</span>
            {one.hint && <span className={styles.hint}>{one.hint}</span>}
            {index === chosen && <Check aria-hidden className={styles.tick} />}
          </div>
        ))}
      </div>
      {name && <input type="hidden" name={name} value={now ?? ''} />}
    </div>
  );
}
