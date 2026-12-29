-- What a person saved. The names belong to the website, so there is no table of components here.
create table saved_components (
  user_id uuid not null references users (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  saved_at timestamptz not null default now(),
  primary key (user_id, slug)
);

create index saved_components_newest_idx on saved_components (user_id, saved_at desc);
