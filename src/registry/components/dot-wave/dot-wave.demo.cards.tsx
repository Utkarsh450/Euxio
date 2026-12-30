import type { ReactNode } from 'react';
import { Action } from '@/registry/core/agent-action';

interface CardProps {
  title: string;
  side: string;
  figure: string;
  unit: string;
  rows: readonly (readonly [label: string, value: string])[];
  action: string;
  done: boolean;
  onPress: () => void;
}

/** The content of a card. The wave does not know it, and turns anything into anything. */
export function Card({ title, side, figure, unit, rows, action, done, onPress }: CardProps) {
  return (
    <div className="p-5">
      <p className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium">
          {done && <span aria-hidden className="size-2 rounded-full bg-[#12a150]" />}
          {title}
        </span>
        <span className="text-muted-foreground">{side}</span>
      </p>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-4xl font-semibold tracking-[-0.04em] tabular-nums">{figure}</span>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </p>
      <dl className="mt-4 rounded-xl bg-foreground/5 px-3.5 text-sm">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 border-border py-2.5 not-first:border-t"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex *:h-11 *:flex-1">
        <Action look={done ? 'outline' : 'approve'} onClick={onPress}>
          {action}
        </Action>
      </div>
    </div>
  );
}

interface PillProps {
  title: string;
  text: string;
  action: string;
  joined: boolean;
  faces: ReactNode;
  onPress: () => void;
}

export function Pill({ title, text, action, joined, faces, onPress }: PillProps) {
  return (
    <div className="flex items-center gap-3 p-3 pl-4">
      <span className="flex -space-x-2">{faces}</span>
      <p className="min-w-0 grow text-sm leading-5">
        <span className="block truncate font-medium">{title}</span>
        <span className="block truncate text-muted-foreground">{text}</span>
      </p>
      <Action look={joined ? 'outline' : 'approve'} onClick={onPress}>
        {action}
      </Action>
    </div>
  );
}
