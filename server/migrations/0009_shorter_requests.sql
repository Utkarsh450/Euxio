-- People only name their design now. Our own picks still have an address and a text, and so do
-- requests from before.
alter table inspirations alter column url drop not null, alter column idea drop not null;
alter table inspirations add constraint inspirations_team_text_check
  check (source <> 'team' or (url is not null and idea is not null));
