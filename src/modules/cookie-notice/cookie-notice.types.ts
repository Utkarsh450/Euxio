export type CookieChoice = 'accepted' | 'declined';

export interface CookieNoticeState {
  /** Null until the visitor decides. */
  choice: CookieChoice | null;
  open: boolean;
  choose: (choice: CookieChoice) => void;
  reopen: () => void;
}
