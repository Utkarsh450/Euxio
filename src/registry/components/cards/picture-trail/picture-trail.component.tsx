import { cn } from '@/registry/core/utils';
import { useTrail } from './picture-trail.hook';
import type { PictureTrailProps } from './picture-trail.types';

/** More than are ever on the screen at once. */
const POOL = 14;

/** Photos follow the pointer over the top of a page. Your words stay in front of them. */
export function PictureTrail({
  pictures,
  gap = 74,
  size = 150,
  wanders = true,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: PictureTrailProps) {
  const trail = useTrail(gap, wanders);
  const pool = pictures.length === 0 ? 0 : Math.max(POOL, pictures.length);
  return (
    <div
      {...props}
      ref={trail.root}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        trail.follow(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        trail.leave();
      }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 isolate -z-1">
        {Array.from({ length: pool }, (_, slot) => (
          <img
            loading="lazy"
            key={slot}
            data-trail
            src={pictures[slot % pictures.length]}
            alt=""
            draggable={false}
            style={{ width: size }}
            className="absolute top-0 left-0 aspect-4/5 max-w-none rounded-2xl object-cover opacity-0 shadow-xl will-change-transform"
          />
        ))}
      </div>
      {children}
    </div>
  );
}
