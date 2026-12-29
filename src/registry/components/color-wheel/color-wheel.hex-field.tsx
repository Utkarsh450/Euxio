import { useAnimate, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { shake } from '@/registry/core/motion';
import { parseHex } from './color-wheel.math';
import { colorWheelStyles as styles } from './color-wheel.styles';

interface HexFieldProps {
  hex: string;
  onCommit: (hex: string) => void;
}

/** Takes a typed or pasted color on Enter, or when you leave it. */
export function HexField({ hex, onCommit }: HexFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const [field, run] = useAnimate<HTMLInputElement>();
  const reducedMotion = useReducedMotion();

  function commit() {
    if (draft === null) return true;
    const next = parseHex(draft);
    if (next) onCommit(next);
    return next !== null;
  }

  return (
    <input
      ref={field}
      type="text"
      aria-label="Hex color"
      aria-invalid={wrong}
      autoComplete="off"
      spellCheck={false}
      maxLength={7}
      value={draft ?? hex}
      onChange={(event) => {
        setDraft(event.target.value);
        setWrong(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        const fine = commit();
        setWrong(!fine);
        if (fine) setDraft(null);
        else if (!reducedMotion) void run(field.current, { x: shake.x }, shake.transition);
      }}
      onBlur={() => {
        commit();
        setDraft(null);
        setWrong(false);
      }}
      className={styles.hex}
    />
  );
}
