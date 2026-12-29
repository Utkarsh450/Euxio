-- Designs to learn from: our own picks, and those that people asked us to show.
create table inspirations (
  id uuid primary key default gen_random_uuid(),
  -- Its name in addresses.
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  source text not null check (source in ('team', 'community')),
  -- Who asked for it. Our own picks belong to nobody.
  user_id uuid references users (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 60),
  url text not null check (url like 'https://%' and char_length(url) <= 500),
  idea text not null check (char_length(idea) between 10 and 160),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  -- What we tell the person when we decline.
  reason text check (char_length(reason) between 1 and 300),
  reviewed_by uuid references users (id) on delete set null,
  reviewed_at timestamptz,
  approved_at timestamptz,
  -- Counted along with each like and view, so a list never has to count rows.
  likes integer not null default 0 check (likes >= 0),
  views bigint not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  check ((source = 'community') = (user_id is not null)),
  check ((status = 'approved') = (approved_at is not null)),
  check (status <> 'pending' or reviewed_at is null)
  -- The counters change often. Room on each page lets Postgres do that without touching an index.
) with (fillfactor = 80);

-- The same design can't be asked for twice, unless it was declined.
create unique index inspirations_url_key on inspirations (lower(url)) where status <> 'declined';
-- Each list reads only its own small index.
create index inspirations_newest_idx on inspirations (approved_at desc, id desc)
  where status = 'approved' and source = 'community';
create index inspirations_waiting_idx on inspirations (created_at, id) where status = 'pending';
create index inspirations_user_idx on inspirations (user_id, created_at desc)
  where user_id is not null;
create index inspirations_reviewed_by_idx on inspirations (reviewed_by)
  where reviewed_by is not null;

-- Apart from the text, so lists never read pictures.
create table inspiration_pictures (
  inspiration_id uuid primary key references inspirations (id) on delete cascade,
  type text not null check (type in ('image/webp', 'image/jpeg')),
  bytes bytea not null check (octet_length(bytes) between 100 and 400000)
);
-- They are packed already.
alter table inspiration_pictures alter column bytes set storage external;

-- One like per person and design.
create table inspiration_likes (
  user_id uuid not null references users (id) on delete cascade,
  inspiration_id uuid not null references inspirations (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, inspiration_id)
);
create index inspiration_likes_inspiration_idx on inspiration_likes (inspiration_id);

-- Who was here today, only to count each person once a day. `viewer` is a keyed hash that changes
-- daily and says nothing about the person. Old days are deleted. The day comes first for that.
create table inspiration_views (
  day date not null,
  inspiration_id uuid not null references inspirations (id) on delete cascade,
  viewer bytea not null check (octet_length(viewer) = 16),
  primary key (day, inspiration_id, viewer)
);
create index inspiration_views_inspiration_idx on inspiration_views (inspiration_id);

-- Our own picks. The website has the same slugs in inspirations.content.ts.
insert into inspirations (slug, source, title, url, idea, status, approved_at, reviewed_at)
select slug, 'team', title, url, idea, 'approved', now(), now()
from (values
  ('aceternity-ui', 'Aceternity UI', 'https://ui.aceternity.com', 'Small, memorable movements'),
  ('react-bits', 'React Bits', 'https://reactbits.dev', 'Pixel snow and the dot grid'),
  ('bencho', 'Bencho', 'https://bencho.dev', 'Blocks that carry a whole task'),
  ('boardui', 'BoardUI', 'https://www.boardui.com', 'Drawings on a headline'),
  ('affect-ui', 'Affect UI', 'https://affectui.com', 'Cards that play by themselves'),
  ('21st-dev', '21st.dev', 'https://21st.dev', 'Playful parts, and prompts for agents'),
  ('cue', 'Cue', 'https://www.cuedesign.space', 'Trying things right in the page'),
  ('horizonx', 'HorizonX', 'https://horizonx.so', 'Textures and shaders'),
  ('atlassian-design', 'Atlassian Design', 'https://atlassian.design', 'Clear states and guidance'),
  ('shadcn-ui', 'shadcn/ui', 'https://ui.shadcn.com', 'Code you own, and the installer we build on'),
  ('transitions-dev', 'Transitions.dev', 'https://transitions.dev', 'Motion with one scale'),
  ('libraries-dev', 'Libraries.dev', 'https://libraries.dev', 'Effects ready for agents'),
  ('inspora', 'Inspora', 'https://www.inspora.design', 'A curated archive of design')
) as picks (slug, title, url, idea);
