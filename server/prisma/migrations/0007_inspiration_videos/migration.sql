-- A short video of a design, if the person sent one. The picture beside it is its first look.
-- Apart from everything else, so lists never read videos.
create table inspiration_videos (
  inspiration_id uuid primary key references inspirations (id) on delete cascade,
  type text not null check (type in ('video/mp4', 'video/webm')),
  bytes bytea not null check (octet_length(bytes) between 100 and 4000000)
);
-- Not packed again, so a part of it can be read without the rest.
alter table inspiration_videos alter column bytes set storage external;

-- New pictures are smaller. `not valid` leaves those alone that came before.
alter table inspiration_pictures drop constraint inspiration_pictures_bytes_check;
alter table inspiration_pictures add constraint inspiration_pictures_bytes_check
  check (octet_length(bytes) between 100 and 200000) not valid;
