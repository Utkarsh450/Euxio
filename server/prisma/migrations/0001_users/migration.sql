-- People. One row per person, however they log in.
create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 320 and position('@' in email) > 1),
  email_verified_at timestamptz,
  name text not null check (char_length(name) between 1 and 200),
  avatar_url text check (avatar_url like 'https://%' and char_length(avatar_url) <= 2048),
  role text not null default 'member' check (role in ('member', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ada@example.com and ada@example.com are the same person.
create unique index users_email_key on users (lower(email));

-- The ways a person can log in. More providers can be added without changing users.
create table user_identities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  provider text not null check (provider in ('google')),
  -- The provider's own id for the person. It stays the same when their email changes.
  provider_user_id text not null check (char_length(provider_user_id) between 1 and 255),
  email text not null,
  last_used_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (provider, provider_user_id),
  unique (user_id, provider)
);

-- Open logins. Only a hash of the token is kept, so a copy of this table opens nothing.
create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  user_agent text check (char_length(user_agent) <= 400),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (expires_at > created_at)
);

create index sessions_user_id_idx on sessions (user_id);
create index sessions_expires_at_idx on sessions (expires_at);

create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_set_updated_at before update on users
for each row execute function set_updated_at();
