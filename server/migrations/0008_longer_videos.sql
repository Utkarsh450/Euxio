-- Room for videos of 30 seconds.
alter table inspiration_videos drop constraint inspiration_videos_bytes_check;
alter table inspiration_videos add constraint inspiration_videos_bytes_check
  check (octet_length(bytes) between 100 and 8000000);
