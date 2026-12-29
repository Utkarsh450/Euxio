import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { formatColor, type ColorFormat } from '@/registry/core/color';
import { useCopy } from '@/registry/core/copy';
import { instant, springy } from '@/registry/core/motion';
import { colorFrom } from './color-loupe.logic';
import { colorLoupeStyles as styles } from './color-loupe.styles';

const formats: readonly ColorFormat[] = ['hex', 'rgb', 'hsl', 'oklch'];
const words = { idle: 'Copy', copied: 'Copied', failed: 'Try again' } as const;

interface PanelProps {
  colors: readonly string[];
  defaultFormat: ColorFormat;
}

/** The kept colors, and one of them as code. */
export function Panel({ colors, defaultFormat }: PanelProps) {
  const [format, setFormat] = useState(defaultFormat);
  const [chosen, setChosen] = useState<{ color: string; newest: string }>();
  const { state, copy } = useCopy();
  const still = useReducedMotion() ?? false;
  const name = useId();
  const [newest] = colors;
  if (newest === undefined) {
    return (
      <div className={styles.panel}>
        <p className={`${styles.current} ${styles.empty}`}>Click the picture to keep a color.</p>
      </div>
    );
  }
  // A new color is shown at once, whatever was chosen before.
  const current =
    chosen?.newest === newest && colors.includes(chosen.color) ? chosen.color : newest;
  const code = formatColor(colorFrom(current), format);

  return (
    <div className={styles.panel}>
      <div className={styles.current}>
        <span aria-hidden style={{ background: current }} className={styles.swatch} />
        <output className={styles.code}>{code}</output>
        <Action look="outline" onClick={() => void copy(code)}>
          {state === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span aria-live="polite">{words[state]}</span>
        </Action>
      </div>
      <div className={styles.foot}>
        <fieldset aria-label="Kept colors" className={styles.kept}>
          <AnimatePresence initial={false} mode="popLayout">
            {colors.map((color) => (
              <motion.button
                key={color}
                layout={still ? false : 'position'}
                type="button"
                aria-label={color}
                aria-pressed={color === current}
                initial={{ scale: still ? 1 : 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: still ? 1 : 0.3, opacity: 0 }}
                transition={still ? instant : springy}
                onClick={() => setChosen({ color, newest })}
                style={{ background: color }}
                className={styles.chip}
              />
            ))}
          </AnimatePresence>
        </fieldset>
        <div role="radiogroup" aria-label="Format" className={styles.formats}>
          {formats.map((option) => (
            <label key={option} className={styles.format}>
              <input
                type="radio"
                name={name}
                value={option}
                checked={option === format}
                onChange={() => setFormat(option)}
                className="sr-only"
              />
              {option.toUpperCase()}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
