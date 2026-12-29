import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

export interface CanvasEngine<Settings> {
  change: (settings: Settings) => void;
  destroy: () => void;
}

export interface EngineParts<Settings> {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  settings: Settings;
  /** The person prefers less motion: draw one calm picture. */
  still: boolean;
}

/** Starts an engine for a canvas, tells it about new settings, and clears it away. Keep `settings` stable. */
export function useCanvasEngine<Settings, Engine extends CanvasEngine<Settings>>(
  create: (parts: EngineParts<Settings>) => Engine | null,
  settings: Settings,
) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const latest = useRef(settings);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    latest.current = settings;
    engine.current?.change(settings);
  }, [settings]);

  useEffect(() => {
    if (!host.current || !canvas.current) return undefined;
    engine.current = create({
      host: host.current,
      canvas: canvas.current,
      settings: latest.current,
      still,
    });
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
  }, [create, still]);

  return { host, canvas, engine };
}
