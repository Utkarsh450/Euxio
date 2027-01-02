import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { useDismiss } from '@/registry/core/dismiss';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { createSwarm } from './swarm-select.engine';
import { typedIndex } from './swarm-select.keys';
import type { SwarmSelectProps } from './swarm-select.types';

interface Options extends Pick<SwarmSelectProps, 'options'> {
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
}
/** Letters typed within this time make one word. */
const SPELLS = 600;

export function useSwarmSelect({ options, value, defaultValue, onValueChange }: Options) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: '', at: 0 });
  const now = value ?? own;
  const chosen = options.findIndex((option) => option.value === now);
  const settings = useMemo(() => ({ isOpen, options }), [isOpen, options]);
  const swarm = useStage(root, createSwarm, settings);
  useDismiss(isOpen, root, () => setIsOpen(false));

  function show() {
    setActive(Math.max(0, chosen));
    setIsOpen(true);
    playSound('whoosh');
  }
  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    swarm.current?.choose(index);
    playSound('whoosh');
    setIsOpen(false);
    setOwn(option.value);
    if (option.value !== now) onValueChange?.(option.value);
  }
  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!isOpen) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) return;
      event.preventDefault();
      show();
      return;
    }
    if (key === 'Tab') {
      setIsOpen(false);
      return;
    }
    const isNew = event.timeStamp - typed.current.at > SPELLS;
    const next = arrowIndex(key, active, options.length);
    if (next !== undefined) setActive(next);
    else if (key === 'Enter' || (key === ' ' && isNew)) choose(active);
    else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      typed.current = { text: isNew ? key : typed.current.text + key, at: event.timeStamp };
      const labels = options.map(({ label }) => label);
      const found = typedIndex(labels, typed.current.text, active);
      if (found >= 0) setActive(found);
    } else return;
    event.preventDefault();
  }
  return {
    root,
    isOpen,
    active,
    chosen,
    now,
    setActive,
    show,
    hide: () => setIsOpen(false),
    choose,
    onKeyDown,
  };
}
