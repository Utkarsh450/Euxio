# From a change to the live website

```text
dev ─► testing ─► Check ─► merge into main ─► Check ─► Vercel shows it to everyone
                                                        ├────► Release server (Neon)
                                                        └────► Live website (waits, then looks)
tag euxio-ui@1.2.3 ─► Release installer ─► npm
```

| Branch    | What it is for                                                         |
| --------- | ---------------------------------------------------------------------- |
| `main`    | The live website                                                       |
| `dev`     | Daily work                                                             |
| `testing` | Work from `dev` that is ready, and is checked before it goes to `main` |
| `ci-cd`   | Changes to the pipeline. They go into `dev` like everything else       |

| File             | When                                              | What                                                                                                                                                                       |
| ---------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check.yml`      | every pull request, every change on `main`        | Types, lint, format, all tests, known security problems, server with a real database, Chrome in four parts, installing every component. **All checks passed** sums them up |
| `security.yml`   | the same, and every Monday                        | CodeQL reads our code and these files. In a pull request, new packages with known problems are refused                                                                     |
| `server.yml`     | after Check passed on `main`                      | Migrates the database, sends the server to Neon, then looks whether it answers                                                                                             |
| `live.yml`       | after Check passed on `main`, and every six hours | Waits until exactly this commit is live, then asks for pages, installer files and the login server. GitHub sends an email when it fails                                    |
| `release.yml`    | a tag `euxio-ui@…`                                | Tests the installer again, publishes it with a signature of where it was built, and writes the release                                                                     |
| `dependabot.yml` | every Monday                                      | One pull request with all small updates                                                                                                                                    |

GitHub's machines have no graphics card and are sometimes slow. A browser test that fails there gets one more try, and the report calls it flaky when that helps. Look at a name that comes up again.

Actions of others are named by their exact commit, so nobody can change them under us. Dependabot raises them.

## Settings that live outside this repository

Do these once. Until then, Vercel publishes `main` without waiting, and the server is sent by hand.

1. **GitHub, Settings → Rules → Rulesets**: a rule for `main` that requires a pull request and the status check `All checks passed`, and blocks force pushes.
2. **Vercel, project euxio → Settings → Deployment Checks**: add the GitHub check `All checks passed`. A new version is then built at once, but people see it only after it passed.
3. **GitHub, Settings → Environments → `production-server`**: allow only the branch `main`. Add the secrets `NEON_API_KEY` (one for this project only), `DATABASE_URL_UNPOOLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `LIVE_COOKIE_SECRET` and `LIVE_PROXY_SECRET`. Then add the repository variables `NEON_PROJECT_ID` and, last of all, `SERVER_DEPLOY` with the value `on`.
4. **npm, package euxio-ui → Settings → Trusted publisher**: GitHub Actions, repository `Utkarsh450/Euxio`, workflow `release.yml`, environment `npm`. No token is needed.

## When something is wrong

- **The new website is broken:** Vercel → Deployments → the last good one → Instant Rollback. It takes seconds. Then fix it with a pull request.
- **The new server is broken:** revert the commit with a pull request. `server.yml` sends the old code again.
- **A migration was wrong:** write a new one that repairs it. Never change one that already ran. Neon can also bring the database back to an earlier minute.

So that going back always works, a migration must suit the old server as well as the new one: first add a column, and remove the old one in a later release.
