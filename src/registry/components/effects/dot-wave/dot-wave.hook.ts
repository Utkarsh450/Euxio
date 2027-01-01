import { useReducedMotion } from 'motion/react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useCanvasEngine } from '@/registry/core/canvas-engine';
import { createDotWave } from './dot-wave.engine';
import type { DotWaveProps } from './dot-wave.types';

type Options = Required<Pick<DotWaveProps, 'state' | 'colors' | 'gap' | 'speed'>>;

const usable = 'button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]';

/** Keeps the old content until the wave has crossed it. A new change starts a new wave on top. */
export function useDotWave({ state, colors, gap, speed }: Options) {
  const still = useReducedMotion() ?? false;
  const [layers, setLayers] = useState([{ key: 0, state }]);
  const top = layers.at(-1) ?? { key: 0, state };
  if (top.state !== state) {
    const next = { key: top.key + 1, state };
    setLayers(still ? [next] : [...layers, next]);
  }

  const onCrossed = useCallback((key: number) => {
    setLayers((now) => now.filter((layer) => layer.key >= key));
  }, []);
  const settings = useMemo(
    () => ({ colors, gap, speed, onCrossed }),
    [colors, gap, speed, onCrossed],
  );
  const { host, canvas, engine } = useCanvasEngine(createDotWave, settings);
  /** The last press: where it was, and whether the button had the focus. */
  const pressed = useRef<{ x: number; y: number; focused: boolean } | null>(null);
  const current = useRef<HTMLDivElement>(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const [layer, box] = [current.current, host.current];
    if (shown.current === top.key || !layer || !box) return;
    shown.current = top.key;
    const { x, y, focused } = pressed.current ?? {
      x: box.clientWidth / 2,
      y: box.clientHeight / 2,
      focused: false,
    };
    pressed.current = null;
    if (engine.current && !still) engine.current.run(top.key, layer, x, y);
    else queueMicrotask(() => onCrossed(top.key));
    // The button that was pressed is gone, so the next one takes over.
    if (focused) layer.querySelector<HTMLElement>(usable)?.focus({ preventScroll: true });
  }, [top.key, still, host, engine, onCrossed]);

  return {
    host,
    canvas,
    current,
    layers: layers.map(({ key }) => ({ key, isTop: key === top.key })),
    /** From the keyboard the wave begins in the middle of the button. */
    press: (event: MouseEvent<HTMLElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      const button = event.target instanceof Element ? event.target.closest('button, a') : null;
      const from = event.detail === 0 && button ? button.getBoundingClientRect() : null;
      pressed.current = {
        x: (from ? from.left + from.width / 2 : event.clientX) - box.left,
        y: (from ? from.top + from.height / 2 : event.clientY) - box.top,
        focused: button?.contains(document.activeElement) ?? false,
      };
    },
  };
}
