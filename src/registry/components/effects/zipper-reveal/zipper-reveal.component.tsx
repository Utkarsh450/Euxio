import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createZipper } from './zipper-reveal.engine';
import { zipperRevealStyles as styles } from './zipper-reveal.styles';
import type { ZipperRevealProps } from './zipper-reveal.types';

/** Covers its content with cloth and a zipper. Pull it, click it, or use the arrow keys. */
export function ZipperReveal({
  color = '#e2443b',
  metal = '#d9b46a',
  label = 'Zipper',
  onOpenChange,
  className,
  children,
  ...props
}: ZipperRevealProps) {
  const settings = useMemo(() => ({ color, metal, onOpenChange }), [color, metal, onOpenChange]);
  const { host, canvas } = useCanvasEngine(createZipper, settings);
  return (
    <div {...props} ref={host} className={cn(styles.root, className)}>
      <div data-behind inert className={styles.behind}>
        {children}
      </div>
      <CanvasLayer canvas={canvas} className={styles.canvas} />
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a range input cannot look like this pull
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className={styles.slider}
      >
        <span className={styles.body} style={{ backgroundColor: metal }} />
        <span className={styles.tab} style={{ backgroundColor: metal }} />
      </div>
    </div>
  );
}
