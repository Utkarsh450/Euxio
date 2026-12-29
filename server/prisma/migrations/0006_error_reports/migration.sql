-- What went wrong, on the website or on this server. The same problem is one row with a count.
create table error_reports (
  id uuid primary key default gen_random_uuid(),
  -- Made from the parts that stay the same each time.
  fingerprint bytea not null unique check (octet_length(fingerprint) = 32),
  source text not null check (source in ('website', 'server')),
  message text not null check (char_length(message) between 1 and 500),
  stack text check (char_length(stack) <= 4000),
  -- The page or the route, never with the part after the question mark.
  path text not null check (char_length(path) <= 200),
  -- For example "Safari on iPhone". Nothing says who it was.
  device text check (char_length(device) <= 80),
  times integer not null default 1 check (times > 0),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index error_reports_newest_idx on error_reports (last_seen_at desc, id desc);
