# Working on this library

| Command                                    | What it does                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                 | Start the site                                                                                                 |
| `pnpm check`                               | Types, lint, format, unit and integration tests                                                                |
| `pnpm test:unit` / `pnpm test:integration` | One test suite                                                                                                 |
| `pnpm test:e2e`                            | Build, then test in Google Chrome                                                                              |
| `pnpm build`                               | Write the static site to `build/client`, with a Brotli file beside each text file                              |
| `pnpm build:registry`                      | Write the install files to `public/r` (also runs with `dev` and `build`)                                       |
| `pnpm test:registry`                       | Install every component into a fresh app and build it                                                          |
| `pnpm test:frameworks`                     | The same in Vue, Svelte, Angular, vanilla, Next.js, a Laravel layout and a plain page; `--only next` tries one |
| `pnpm server`                              | Start the login server on port 4100                                                                            |
| `pnpm previews` / `pnpm share-pictures`    | Make the pictures of the components, and those for shared links                                                |
| `pnpm demo`                                | Make `docs/demo.gif`                                                                                           |
| `pnpm test:server`                         | Test the server with a local Postgres database of its own                                                      |

See [the architecture decision](decisions/0001-architecture.md) for the folder rules.

## Adding a component

Make a folder in `src/registry/components/<category>`. The website, the installer and the checks find it by themselves, so there is no list to change. Three files in it are not installed:

- `<name>.meta.ts`: its name, category, height, search words and what to try first
- `<name>.demo.tsx`: the live demo, the only export of the file
- `<name>.example.tsx`: the shortest working use, exported as `Example`. `pnpm test:registry` builds all of them in a new app

Then run `pnpm previews` and `pnpm share-pictures` for its pictures, and add a browser test.

## Brotli on your host

The build writes `file.br` beside every page, script and style. Vercel, Netlify and Cloudflare pack files by themselves. For your own nginx, turn on `brotli_static`.

## Before you publish

Build with `VITE_SITE_URL=https://name.com` and `VITE_API_URL=https://api.name.com`. The first one adds `sitemap.xml`, the true address of each page and the pictures for shared links. Then add the site to Google Search Console and send it `sitemap.xml`.

`llms.txt` and `components/<name>.md` are written for AI tools with every build.

## Checks on GitHub

What runs when, and how a change gets to the live website, is in [deployment.md](deployment.md). GitHub's machines have no graphics card, so tests with the tag `@graphics` are left out there. Run them on your own computer before you merge a change to a component: `pnpm test:e2e --grep @graphics`. The steps that jobs share are in `.github/actions`. Before each commit, Lefthook checks format and lint of the changed files.

To see what a slow machine would find, run `SLOW=6 pnpm test:e2e`. The browser then works six times slower.

## Login server

`server/` is a Fastify server with one folder per feature: `health`, `users`, `sessions`, `auth`, `saved`, `inspirations` and `errors`.

1. `createdb component_library`
2. Copy `server/.env.example` to `server/.env` and fill it in.
3. In Google Cloud Console, add `http://localhost:4100/auth/google/callback` to the authorized redirect URIs.
4. `pnpm --dir server migrate`, then `pnpm server`.

The tables are described in `server/prisma/schema`, one file for each feature. `src/database/database.ts` makes the only Prisma client, and only the `*.repository.ts` files ask it anything. What Prisma can't write, such as `for update` or `on conflict` with a condition, is SQL with `$queryRaw`, whose values never become part of the text. To change a table, edit the schema, then run `pnpm --dir server exec prisma migrate dev --name what-changes` and read the SQL it wrote: checks, triggers and indexes on expressions are only in the migrations.

### The live server

The website is on Vercel. The server and its database are on Neon: `neon.ts` describes them, and `src/function.ts` runs the same server there. Vercel passes `/api` on to it (`vercel.json`), so the login cookie stays on one site.

1. `neon env pull` writes the address of the database to `.env.local`, which is never committed.
2. `pnpm migrate:live` brings its tables up to date.
3. `neon deploy --env server/.env` sends the server. It reads `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `LIVE_COOKIE_SECRET` from that file, and nothing else.

### Requests, likes and views

The server can take designs from people, let an admin approve, change and delete them, and count likes and views. The website has no pages for it at the moment: the last commit that had them is `b8ac750`. Keep `DESIGN_UPLOADS=off` until they are back. To make someone an admin, let them log in once, then run `pnpm --dir server make-admin name@example.com`. It counts within a minute.

A like needs a login and counts once per person. A view counts once a day per person. The numbers live beside each design, so no list ever counts rows.

The strip above the header is `src/modules/marketing/sale/sale.content.ts`. Add `from` and `until` when the days are certain, or set it to `null` to remove it.

### Problems

The website and the server note what goes wrong in the table `error_reports`, without who it was. The same problem is one row with a count. An admin reads them on `/errors`. Set `ERROR_WEBHOOK_URL` to a Slack or Discord webhook to hear about new ones at once, ten an hour at most.

### Backup

`pnpm --dir server backup` saves the database in one checked file and deletes those older than two weeks. It needs the Postgres tools (`pg_dump`), of the same main version as the database: older ones can't save it, and newer ones can't always put it back. The files hold names and email addresses, so keep them private, and on another machine than the database. Run it every night on the live server, for example with cron:

```
0 3 * * * cd /path/to/project && pnpm --dir server backup /mnt/backups
```

To go back to one, stop the server and run `pnpm --dir server restore <file> --replace <name of the database>`. Try this once before you need it.

### Settings

`REDIS_URL` is optional. With it, the person behind a login and their saved list are kept in Redis for a minute, and changes clear them at once. Without Redis, or when it stops, every answer comes from Postgres. Changes made by hand in the database can take a minute to show.

Each visitor may ask 200 times a minute, and 20 times for the login. Redis counts for all servers together. Without it, each server counts by itself. On a host, set `TRUSTED_PROXIES` to the addresses of its proxy: visitors are told apart by the address it passes on. Wrong ones make all visitors share one limit, and in production the server does not start without this setting.

The live website is on Vercel and passes `/api` on to the server, which sees only the address of Vercel. So `vercel.json` adds `PROXY_SECRET` to each of these requests. With the right secret, the server believes the address that Vercel names. Everyone else is known by the address they come from. The value must be the same in both places: `PROXY_SECRET` on Vercel, and `LIVE_PROXY_SECRET` in `server/.env` for `neon deploy`.

`/health` says that it runs, `/health/ready` that the database answers too. The website finds the server through `VITE_API_URL` at build time. In development it uses `http://localhost:4100`. The website and the server must be on the same site (for example `example.com` and `api.example.com`), because the login cookie does not travel further.

## The installer

The command is our own package in `packages/cli`. Every component travels inside it, so installing needs no website. `pnpm build:cli` builds it, and `pnpm test:registry` adds every component to a new app.

To publish a new version: raise `version` in `packages/cli/package.json`, merge that, then `git tag euxio-ui@<version>` and push the tag. GitHub tests it again and publishes it.

`src/shared/vendor/react-bits` is for our website only. Its license does not allow offering it as an installable component.
