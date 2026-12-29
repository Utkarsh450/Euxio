-- When each device was last here, so people can recognise the ones they no longer use.
alter table sessions add column last_seen_at timestamptz;
update sessions set last_seen_at = created_at;
alter table sessions
  alter column last_seen_at set default now(),
  alter column last_seen_at set not null;

-- Serves the list of devices page by page, and everything the old index on user_id did.
-- last_seen_at is left out on purpose: it changes often, and then no index has to change with it.
create index sessions_user_newest_idx on sessions (user_id, created_at desc, id desc);
drop index sessions_user_id_idx;
