-- Who made a design, in their own words, and where to find them. It may be a studio, so it is not
-- always the name of the account that asked.
alter table inspirations
  add column maker text check (char_length(maker) between 1 and 60),
  add column maker_url text check (maker_url like 'https://%' and char_length(maker_url) <= 500);

update inspirations set maker = left(users.name, 60)
from users where users.id = inspirations.user_id;

alter table inspirations
  add constraint inspirations_credit_check
    check ((source = 'community') = (maker is not null) and (maker is not null or maker_url is null));
