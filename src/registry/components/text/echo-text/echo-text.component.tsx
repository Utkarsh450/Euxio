import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { useEcho } from './echo-text.hook';
import type { EchoTextProps } from './echo-text.types';

const palette = ['#ffb800', '#ff7a1a', '#ff3d6e', '#c13bff', '#5b5bff', '#1fa2ff'] as const;

/** Text with colored echoes behind it. They swing away from the pointer, and a tap throws them out. */
export function EchoText({
  text,
  colors = palette,
  depth = 0.34,
  idle = true,
  className,
  ...props
}: EchoTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  useEcho(root, colors.length, { depth, idle });
  return (
    <span {...props} ref={root} className={cn('relative isolate inline-block', className)}>
      <span className="relative">{text}</span>
      {colors.map((color, at) => (
        <span
          // oxlint-disable-next-line react/no-array-index-key -- a place in the row, not an item
          key={at}
          data-echo
          aria-hidden
          style={{ color, zIndex: -1 - at }}
          className="pointer-events-none absolute inset-0 will-change-transform select-none"
        >
          {text}
        </span>
      ))}
    </span>
  );
}
