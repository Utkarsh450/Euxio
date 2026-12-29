-- Prisma sends times in UTC and does not say so. A database with another time zone would read them
-- as its own, and logins would end hours too early or too late. Counts for new connections.
do $$
begin
  execute format('alter database %I set timezone to %L', current_database(), 'UTC');
end;
$$;
