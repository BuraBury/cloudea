<h1 align="center">
  <a href="https://cloudea-nails.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
      <img src="docs/logo-light.svg" alt="Cloudea Nail Studio" width="480">
    </picture>
  </a>
</h1>

<p align="center">
  The website of Cloudea Nail Studio, in Polish and German.
  <br>
  <a href="https://cloudea-nails.com"><strong>cloudea-nails.com</strong></a>
</p>

## Highlights

- **Mother-of-pearl background** animated in WebGL, still for visitors who prefer reduced motion
- **Prerendered pages** that show up before any JavaScript runs, in Polish and in German under `/de`
- **Prices, gallery and salon policy** on the site, booking on Booksy or WhatsApp

Built with React, TypeScript, [TanStack Start](https://tanstack.com/start) and Tailwind CSS. Runs on Cloudflare Workers.

## Getting started

Run `nvm install` first: it installs the exact Node version from `.nvmrc` if needed and switches to it. npm refuses to run on any other version.

When upgrading Node, change `.nvmrc`, `devEngines` and `packageManager` together, or the Cloudflare deploy can fail.

Install scripts of dependencies are blocked by default. If npm warns about a new one, review it with `npm install-scripts ls` and decide with `npm install-scripts approve <package>` or `npm install-scripts deny <package>`.

```sh
npm install
npm run dev
```

Run `npm run check` before you push: it checks the formatting, lint and types, runs the tests and builds. The same checks run on every pull request. The tests need the [local database](#database).

`npm install` also switches on a pre-commit hook that stops a commit when the formatting, lint or types fail. Fix the formatting with `npm run format`. In an emergency, skip the hook with `git commit --no-verify`: the pull request still runs every check.

Run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once, so `git blame` skips the commits that only change the formatting.

| Script               | What it does                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`        | Runs the site and its server code locally, in Cloudflare's Worker runtime                |
| `npm run build`      | Builds the Worker and prerenders the pages into `dist`                                   |
| `npm run preview`    | Serves the finished build locally                                                        |
| `npm run format`     | Formats everything with oxfmt                                                            |
| `npm run cf-typegen` | Updates `worker-configuration.d.ts` after a change in `wrangler.jsonc` or `.env.example` |
| `npm run db:start`   | Starts the local database and replaces `.env.local` with its address and keys            |
| `npm run deploy`     | Builds and deploys straight to the live site                                             |

## Where to change things

| What                      | Where                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Texts and page titles     | `src/i18n/locales`                                                                        |
| Photos                    | `src/assets/gallery`, listed in `src/data/gallery.ts` and described in `src/i18n/locales` |
| Prices, links and policy  | `src/data`                                                                                |
| Page sections             | `src/sections`                                                                            |
| Colours, spacing and type | `src/index.css`                                                                           |
| Routes                    | `src/routes`, matched to their addresses in `vite.config.ts`                              |
| Database structure        | `supabase/migrations`                                                                     |
| Server code               | `src/routes/api`, starting with `GET /api/status`                                         |

A new page needs its address, without `/de`, in both `routes` and `prerenderedPaths` in `vite.config.ts`. API routes are never prerendered. `src/routeTree.gen.ts` is generated, so don't edit it.

Dependencies use exact versions. Add one with plain `npm install <package>`, and `.npmrc` makes sure the exact version is saved.

## Database

The server code reads from [Supabase](https://supabase.com/docs). Only `src/lib/supabase.server.ts` uses the secret key, and the build fails if code for the browser imports that file. `GET /api/status` says whether the database answers: 200 when it does, 503 when it doesn't.

Running it locally needs [OrbStack](https://orbstack.dev) (`brew install --cask orbstack`, then open it once) or another tool that works like Docker.

1. Run `npm run db:start`. The first time takes a few minutes. Restart `npm run dev` if it is already running. The script rewrites `.env.local` every time, so keep other local values in `.env`.
2. Run `npx supabase stop` when you're done. The data stays until the next start.

Change the structure only with migrations: `npx supabase migration new <name>` creates one, and `npx supabase db reset` rebuilds the local database from all of them. Every table created in or moved to the `public` schema gets row level security, which can't be turned off there, and nothing can reach a new table or function through Supabase's API until it is granted. Grant `service_role` what the server code needs in the same migration.

Tests of the API routes sit next to them and can set the clock with `vi.setSystemTime()`. That doesn't change `now()` in the database, so pass the time from the server code when it matters.

### Previews

A preview runs a branch on Cloudflare with the test project's database. Once set up as below, it never gets the secrets of the live site. Don't use `wrangler versions upload` for this: its links run with the live site's secrets.

Set up once, after `npx wrangler login` and `npx supabase login`:

1. Copy the project URL and a secret key (`sb_secret_...`) of the **test** project from **Settings > API Keys** in Supabase.
2. Run `npx wrangler preview base-config secret put SUPABASE_URL` and `npx wrangler preview base-config secret put SUPABASE_SECRET_KEY`, and paste each value when asked. Only previews created afterwards get them.
3. Run `npx supabase link` and choose the test project.
4. In the Cloudflare dashboard, open the Worker and go to **Settings > Build > Branch control**. If it offers to set up Worker Previews, accept it or clear **Enable Preview Builds**. Until then, every pushed branch can get a preview with the live site's secrets. The switch to Worker Previews can't be undone.

For each preview:

1. Run `npx supabase db push --remote` if the branch has new migrations.
2. Run `npm run build` and `npx wrangler preview`, and open `/api/status` at the address it prints.
3. To see the CPU time of a request, open the Worker in the Cloudflare dashboard, then **Previews**, the preview and **Observability**, and look for `$workers.cpuTimeMs` in the log of the request. The free plan allows 10 ms per request.

## Releasing

Work lands on `dev`. Every push to `main` goes live: Cloudflare builds it and runs `npx wrangler deploy`, which uploads the Worker together with the prerendered pages.

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and merge it back.
2. Open a pull request from `dev` into `main` and merge it once its check has passed.
3. Publish a GitHub release from `main`, tagged `vX.Y.Z`.
