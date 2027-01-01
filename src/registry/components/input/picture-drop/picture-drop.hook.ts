import { useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { createArrivalEngine, type ArrivalEngine } from './picture-drop.engine';
import { problemOf } from './picture-drop.file';
import type { DroppedPicture, PictureDropProps } from './picture-drop.types';

const middle = { x: 0.5, y: 0.5 };
/** Null when it can not be opened. The page then shows what it has. */
async function load(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode().then(
    () => image,
    () => null,
  );
}

interface Spot {
  clientX: number;
  clientY: number;
}

type Options = Required<Pick<PictureDropProps, 'value' | 'onValueChange' | 'arrival' | 'maxSize'>>;

export function usePictureDrop({ value, onValueChange, arrival, maxSize }: Options) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ArrivalEngine | null>(null);
  const still = useReducedMotion() ?? false;
  const at = useRef(middle);
  /** The picture that lies in the page. The canvas above it shows the one on its way. */
  const [shown, setShown] = useState(value);
  const [problem, setProblem] = useState<string | null>(null);
  /** Addresses made here, for files of the visitor. */
  const own = useRef<string | null>(null);

  useEffect(() => {
    engine.current = canvas.current && createArrivalEngine(canvas.current);
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  const show = useEffectEvent(async (next: DroppedPicture | null, isCurrent: () => boolean) => {
    if (next?.src === shown?.src) return;
    const moving = next ?? shown;
    const place = at.current;
    at.current = middle;
    const image = moving && !still && engine.current ? await load(moving.src) : null;
    if (!isCurrent()) return;
    if (!image || !engine.current || !next) setShown(next);
    if (!image) return;
    engine.current?.play({
      image,
      arrival,
      at: place,
      leaving: !next,
      onDone: () => {
        if (next) setShown(next);
        else engine.current?.clear();
      },
    });
    playSound(next ? 'whoosh' : 'remove');
  });
  useEffect(() => {
    let current = true;
    void show(value, () => current);
    return () => {
      current = false;
    };
  }, [value]);

  // An address made here is given back once nothing shows it any more.
  useEffect(() => {
    const address = own.current;
    if (address && value?.src !== address && shown?.src !== address) {
      URL.revokeObjectURL(address);
      own.current = null;
    }
  }, [value, shown]);

  const isOver = ({ clientX, clientY }: Spot) => {
    const place = box.current?.getBoundingClientRect();
    if (!place) return false;
    const x = (clientX - place.left) / place.width;
    const y = (clientY - place.top) / place.height;
    return x >= 0 && x <= 1 && y >= 0 && y <= 1;
  };
  const aim = ({ clientX, clientY }: Spot) => {
    const place = box.current?.getBoundingClientRect();
    if (!place?.width) return;
    at.current = {
      x: (clientX - place.left) / place.width,
      y: (clientY - place.top) / place.height,
    };
  };

  return {
    box,
    canvas,
    shown,
    /** On its way, or still loading. */
    busy: value !== null && value.src !== shown?.src,
    problem,
    isOver,
    aim,
    settled: () => engine.current?.clear(),
    choose: (next: DroppedPicture | null, file?: File) => {
      setProblem(null);
      onValueChange(next, file);
    },
    take: (file: File | undefined) => {
      if (!file) return;
      const wrong = problemOf(file, maxSize);
      setProblem(wrong);
      if (wrong) {
        playSound('error');
        return;
      }
      const src = URL.createObjectURL(file);
      if (own.current) URL.revokeObjectURL(own.current);
      own.current = src;
      onValueChange({ src, alt: file.name }, file);
    },
  };
}
