import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface EditorPort {
  id: string;
  label: string;
}

export interface EditorNode {
  id: string;
  title: string;
  /** What it does, in a few words. */
  note?: string;
  icon?: ReactNode;
  /** Any CSS color, behind the icon. */
  color?: string;
  /** Its top left corner on the board. */
  x: number;
  y: number;
  inputs?: readonly EditorPort[];
  outputs?: readonly EditorPort[];
  /** Shown as a light around it. */
  state?: 'running' | 'done' | 'failed';
}

/** A card people can add. */
export type EditorKind = Omit<EditorNode, 'id' | 'x' | 'y' | 'state'>;

export interface EditorLink {
  id: string;
  from: string;
  fromPort: string;
  to: string;
  toPort: string;
  /** Something is on its way through it. */
  flowing?: boolean;
}

export interface NodeEditorProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  label: string;
  nodes: readonly EditorNode[];
  links: readonly EditorLink[];
  /** Leave both out to only show it. */
  onNodesChange?: (nodes: readonly EditorNode[]) => void;
  onLinksChange?: (links: readonly EditorLink[]) => void;
  /** Cards to choose from, where a wire is dropped on the free board or after a double click. */
  kinds?: readonly EditorKind[];
  /** Cards stop on a grid this wide, in pixels. 1 is none. */
  snap?: number;
}
