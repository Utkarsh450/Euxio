export interface SearchItem {
  slug: string;
  name: string;
  description: string;
  /** Other words people may type for the same thing. */
  keywords?: string;
  topic: string;
  /** Shown first while nothing was viewed yet. */
  isNew?: boolean;
}

export interface SearchTopic {
  value: string;
  label: string;
}

export interface CommandSearchState {
  open: boolean;
  /** Counts how often it was opened, so every time starts fresh. */
  session: number;
  setOpen: (open: boolean) => void;
}
