import { cn } from '@/registry/core/utils';
import { usePixelSwap } from './pixel-swap.hook';
import { pixelSwapStyles as styles } from './pixel-swap.styles';
import type { PixelSwapProps } from './pixel-swap.types';

/** Where in the element something happened, as parts of its width and height. */
const placeIn = (element: Element, x: number, y: number) => {
  const box = element.getBoundingClientRect();
  return { x: (x - box.left) / (box.width || 1), y: (y - box.top) / (box.height || 1) };
};

/** Two faces and a wave of pixels between them. Point at it, tap it, or press Enter. */
export function PixelSwap({
  front,
  back,
  color,
  columns = 14,
  trail = true,
  duration = 0.7,
  className,
  onClick,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...props
}: PixelSwapProps) {
  const { canvas, open, showsBack, swap, mark, lift } = usePixelSwap({ color, columns, duration });
  return (
    <button
      type="button"
      {...props}
      aria-pressed={open}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== 'mouse') return;
        swap(true, placeIn(event.currentTarget, event.clientX, event.clientY));
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!trail || event.pointerType !== 'mouse') return;
        mark(placeIn(event.currentTarget, event.clientX, event.clientY));
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        lift();
        if (event.pointerType !== 'mouse') return;
        swap(false, placeIn(event.currentTarget, event.clientX, event.clientY));
      }}
      onClick={(event) => {
        onClick?.(event);
        // The keyboard has no place, so the pixels start in the middle.
        const pointed = event.detail > 0;
        swap(
          !open,
          pointed ? placeIn(event.currentTarget, event.clientX, event.clientY) : undefined,
        );
      }}
      className={cn(styles.root, className)}
    >
      <span className={cn(styles.face, showsBack && styles.away)}>{front}</span>
      <span className={cn(styles.face, !showsBack && styles.away)}>{back}</span>
      <canvas ref={canvas} aria-hidden className={styles.canvas} />
    </button>
  );
}
