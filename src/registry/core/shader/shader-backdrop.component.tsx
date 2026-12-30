import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { createShaderEngine, type ShaderEngine } from './shader.engine';
import type { BackdropProps, ShaderSettings } from './shader.types';

interface ShaderBackdropProps extends Omit<BackdropProps, 'speed'>, ShaderSettings {
  fragment: string;
  /** The picture is on the canvas now. */
  onPicture?: () => void;
}

/** A moving picture behind your content. Without WebGL it is a quiet gradient. */
export function ShaderBackdrop({
  fragment,
  colors,
  speed,
  values,
  trail,
  picture,
  onPicture,
  className,
  style,
  children,
  ...props
}: ShaderBackdropProps) {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<ShaderEngine | null>(null);
  const latest = useRef<ShaderSettings>({ colors, speed, values, trail, picture });
  const pictureReady = useRef(onPicture);
  /** Before the page runs, nothing is drawn yet. Without WebGL it stays plain. */
  const [state, setState] = useState<'waiting' | 'plain' | 'live'>('waiting');
  const plain = state === 'plain';
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    pictureReady.current = onPicture;
  }, [onPicture]);

  useEffect(() => {
    latest.current = { colors, speed, values, trail, picture };
    engine.current?.change(latest.current);
  }, [colors, speed, values, trail, picture]);

  useEffect(() => {
    if (!root.current) return undefined;
    engine.current = createShaderEngine(root.current, {
      fragment,
      still,
      settings: latest.current,
      onPicture: () => pictureReady.current?.(),
    });
    setState(engine.current === null ? 'plain' : 'live');
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
  }, [fragment, still]);

  const [first, second] = colors;
  return (
    <div
      {...props}
      ref={root}
      data-waiting={state === 'waiting' || undefined}
      data-plain={plain || undefined}
      style={
        plain
          ? {
              backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${first} 30%, transparent), color-mix(in srgb, ${second} 30%, transparent))`,
              ...style,
            }
          : style
      }
      className={cn('relative isolate overflow-hidden', className)}
    >
      {children}
    </div>
  );
}
