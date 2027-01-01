/** What a component is for: the folder it is in. Their names and order are in `showcase.topics.ts`. */
export type ComponentTopic =
  | 'agents'
  | 'text'
  | 'buttons'
  | 'cards'
  | 'effects'
  | 'backgrounds'
  | 'landing'
  | 'input'
  | 'work'
  | 'data'
  | 'feedback'
  | 'media'
  | 'widgets';

/** A single control, a larger piece for a whole task, or a small live tile. */
export type ComponentGroup = 'components' | 'blocks' | 'widgets';

/** Where the pointer goes, and what it does there, when `make-previews.mjs` takes the picture. */
export interface ComponentPreview {
  /** Shares of the width and the height. Leave it out for a component that rests. */
  at?: readonly [across: number, down: number];
  action?: 'tap' | 'hold' | 'wipe' | 'burst' | 'pull' | 'topple' | 'unzip';
  /** It fills the card itself, so it needs no artwork behind it. */
  plain?: true;
}

/** All a component says about itself. Every list is made from these. */
export interface ComponentMeta {
  slug: string;
  name: string;
  description: string;
  version: string;
  group: ComponentGroup;
  /** Of the demo, in pixels. */
  height: number;
  /** Other words people may search for. */
  keywords: string;
  /** What to do first. Many components rest until someone touches them. */
  hint: string;
  /** In which round it was added. A higher number is newer, and the newest come first. */
  round: number;
  /** Fits a dashboard, an admin page or another tool people work in all day. */
  workspace?: true;
  preview?: ComponentPreview;
}

/** The same, with what its folder says. */
export interface ListedComponent extends ComponentMeta {
  topic: ComponentTopic;
}
