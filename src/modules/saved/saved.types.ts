/** Something the account does not know yet. */
export interface SavedChange {
  slug: string;
  saved: boolean;
}

/** What stays in the browser. */
export interface SavedData {
  /** The newest first. */
  slugs: readonly string[];
  /** The person the list belongs to, or null while it only belongs to this browser. */
  owner: string | null;
  /** The oldest first. Always empty without an owner. */
  changes: readonly SavedChange[];
}

export interface SavedState extends SavedData {
  /** The last try to reach the account did not work. */
  failed: boolean;
  toggle: (slug: string) => void;
}
