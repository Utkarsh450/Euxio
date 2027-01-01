/** What we tell our server when something breaks. */
export interface Report {
  message: string;
  stack: string | null;
  path: string;
}

/** A problem as the admin sees it. */
export interface KnownError {
  id: string;
  source: 'website' | 'server';
  message: string;
  stack: string | null;
  path: string;
  device: string | null;
  times: number;
  lastSeenAt: string;
}

export interface KnownErrors {
  errors: readonly KnownError[];
  next: string | null;
}
