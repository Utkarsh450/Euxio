export interface AccountUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  /** May decide about requests. The server checks it again. */
  isAdmin: boolean;
}

export type LoginResult = 'done' | 'cancelled' | 'failed' | 'suspended';

/** Something people need to know. Everything else shows itself. */
export type AccountProblem = 'failed' | 'suspended' | 'unavailable' | 'logout';

export interface AccountState {
  /** Our server did not say who is here. */
  unreachable: boolean;
  /** `checking` only when this browser was logged in before. */
  status: 'out' | 'checking' | 'in';
  user: AccountUser | null;
  problem: AccountProblem | null;
  loginOpen: boolean;
  check: () => Promise<void>;
  logOut: () => Promise<void>;
  setProblem: (problem: AccountProblem | null) => void;
  setLoginOpen: (open: boolean) => void;
}
