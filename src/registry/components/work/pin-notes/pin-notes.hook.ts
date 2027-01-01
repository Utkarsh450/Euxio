import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { withNote } from './pin-notes.logic';
import type { PinNotesProps } from './pin-notes.types';

/** Resting, choosing a part, or writing the note of one. */
export function usePinNotes({ pins, onPinsChange }: Pick<PinNotesProps, 'pins' | 'onPinsChange'>) {
  const [picking, setPicking] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  /** Counts the openings, so a note opened again while it still closes starts fresh. */
  const [turn, setTurn] = useState(0);
  const layer = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLSpanElement>(null);

  const focusAdd = () => add.current?.querySelector('button')?.focus();
  function stop() {
    setPicking(false);
    focusAdd();
  }
  const escape = useEffectEvent(stop);
  useEffect(() => {
    if (!picking) return undefined;
    const listen = (event: KeyboardEvent) => {
      if (event.key === 'Escape') escape();
    };
    document.addEventListener('keydown', listen);
    return () => document.removeEventListener('keydown', listen);
  }, [picking]);

  /** The focus stays where the person is, unless they pressed somewhere else. */
  function close(target: string, text: string, focus: boolean) {
    const next = withNote(pins, target, text);
    const had = pins.find((pin) => pin.target === target);
    setOpen(null);
    if (next.find((pin) => pin.target === target)?.note !== had?.note) {
      onPinsChange(next);
      playSound(next.length < pins.length ? 'remove' : 'drop');
    }
    if (!focus) return;
    const pin = [...(layer.current?.querySelectorAll<HTMLElement>('[data-number]') ?? [])].find(
      ({ dataset }) => dataset['number'] === target,
    );
    if (text.trim() && pin) pin.focus();
    else focusAdd();
  }

  return {
    picking,
    open,
    turn,
    layer,
    add,
    togglePicking: () => {
      setOpen(null);
      setPicking(!picking);
    },
    stop,
    choose: (target: string) => {
      setPicking(false);
      setOpen(target);
      setTurn((now) => now + 1);
    },
    close,
  };
}
