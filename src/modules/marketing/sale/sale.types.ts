export interface Sale {
  /** With the season, what a person closed. A new id or a new season brings the strip back. */
  id: string;
  /** While we wait for it, and while it runs. `{season}` becomes winter, spring, summer or autumn. */
  soon: string;
  live: string;
  action: { label: string; to: string };
  /** First and last day, as 2027-01-31. Leave them out until they are certain. */
  from?: string;
  until?: string;
}
