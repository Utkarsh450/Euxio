import { useMemo, useRef, type CSSProperties, type MouseEvent } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { MOST_KEYS, touch, useKeyPlaces, useTyping } from './glass-keys.hook';
import { glassKeysShader } from './glass-keys.shader';
import { glassKeysStyles as styles } from './glass-keys.styles';
import type { GlassKeysProps } from './glass-keys.types';

const palette = ['#3d6bff', '#ff4f8b', '#ffb43d'] as const;

interface Gradient extends CSSProperties {
  '--from': string | undefined;
  '--to': string | undefined;
}
const gradientOf = (from?: string, to?: string): Gradient => ({ '--from': from, '--to': to });

/** Keys of solid glass with something alive in each. Press them, or type their letters. */
export function GlassKeys({
  keys,
  bar,
  colors = palette,
  speed = 1,
  bend = 1,
  tilt = 1,
  onPress,
  className,
  ...props
}: GlassKeysProps) {
  const root = useRef<HTMLDivElement>(null);
  const shown = keys.slice(0, MOST_KEYS - 1);
  const names = [...shown, ...(bar ? [bar] : [])].map(({ name }) => name);
  const places = useKeyPlaces(root, names.length);
  const hasBar = bar !== undefined;
  const values = useMemo(
    () => ({ ...places, uBend: bend, uTilt: tilt, uBar: hasBar ? 1 : 0 }),
    [places, bend, tilt, hasBar],
  );

  function press(index: number) {
    playSound('tick');
    const name = names[index];
    if (name !== undefined) onPress?.(name);
  }
  useTyping(root, press);

  const partsOf = (index: number, letter: string) => ({
    'data-glass-key': letter.toLowerCase(),
    // Seen until the glass is drawn, and where there is no WebGL.
    style: gradientOf(colors[index % 3], colors[(index + 1) % 3]),
    onClick: (event: MouseEvent) => {
      // Enter and Space make a click without a pointer, so the glass has not felt it yet.
      if (event.detail === 0) touch(event.currentTarget);
      press(index);
    },
  });

  return (
    <div {...props} ref={root} className={cn('@container', className)}>
      <ShaderBackdrop
        fragment={glassKeysShader}
        colors={colors}
        speed={speed}
        values={values}
        className={`size-full ${styles.root}`}
      >
        <ul className={styles.list}>
          {shown.map(({ letter, name, detail, href }, index) => {
            const face = (
              <span aria-hidden className={styles.letter}>
                {letter}
              </span>
            );
            const shared = {
              ...partsOf(index, letter),
              'aria-label': detail ? `${name}, ${detail}` : name,
              className: `group/key ${styles.key} ${styles.square}`,
            };
            return (
              <li key={`${letter}-${name}`} className={`${styles.item} ${styles.slot}`}>
                {href ? (
                  <a href={href} {...shared}>
                    {face}
                  </a>
                ) : (
                  <button type="button" {...shared}>
                    {face}
                  </button>
                )}
                <span aria-hidden className={styles.name}>
                  {name}
                </span>
                {detail && (
                  <span aria-hidden className={styles.detail}>
                    {detail}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {bar && (
          <div className={styles.item}>
            <button
              type="button"
              {...partsOf(shown.length, ' ')}
              aria-label={bar.detail ? `${bar.name}, ${bar.detail}` : bar.name}
              className={`group/key ${styles.key} ${styles.bar}`}
            />
            <span aria-hidden className={styles.name}>
              {bar.name}
            </span>
            {bar.detail && (
              <span aria-hidden className={styles.detail}>
                {bar.detail}
              </span>
            )}
          </div>
        )}
      </ShaderBackdrop>
    </div>
  );
}
