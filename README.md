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
- **Prices, gallery, salon policy and online booking** on the site, with links to Booksy and WhatsApp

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

| What                      | Where                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| Texts and page titles     | `src/i18n/locales`                                                                                        |
| Photos                    | `src/assets/gallery`, listed in `src/data/gallery.ts` and described in `src/i18n/locales`                 |
| Prices, links, policies   | `src/data`                                                                                                |
| Booking rules             | `src/lib/bookingRules.ts`, opened to visitors with `bookingIsPublic` in `src/data/links.ts`               |
| Requests for a visit      | `src/lib/visitRules.ts`: the limits, and `requestsNeedConfirmation` for whether Klaudia confirms each one |
| Opening hours             | `src/lib/calendarRules.ts`, with the rules for when a visit can start                                     |
| Page sections             | `src/sections`                                                                                            |
| Colours, spacing and type | `src/index.css`                                                                                           |
| Routes                    | `src/routes`, matched to their addresses in `vite.config.ts`                                              |
| Database structure        | `supabase/migrations`                                                                                     |
| Server code               | `src/routes/api`, starting with `GET /api/status`                                                         |
| Klaudia's panel           | `src/pages/AdminPage.tsx`, with the rules for answering in `src/lib/panelRules.ts`                        |
| Sending email             | `src/lib/email.server.ts`                                                                                 |
| Emails about a visit      | `src/lib/visitEmails.ts`, with the look in `src/lib/emailLayout.ts`                                       |
| Signing in                | `src/lib/session.server.ts`, and `src/lib/panel.server.ts` for who may open `/admin`                      |
| Email with the code       | `supabase/templates/sign-in-code.html`                                                                    |

A new page needs its address, without `/de`, in both `routes` and `prerenderedPaths` in `vite.config.ts`. API routes are never prerendered. `src/routeTree.gen.ts` is generated, so don't edit it.

Dependencies use exact versions. Add one with plain `npm install <package>`, and `.npmrc` makes sure the exact version is saved.

## Database

The server code reads from [Supabase](https://supabase.com/docs). Only `src/lib/supabase.server.ts` uses the secret key, and the build fails if code for the browser imports that file. `GET /api/status` says whether the database answers: 200 when it does, 503 when it doesn't.

Running it locally needs [OrbStack](https://orbstack.dev) (`brew install --cask orbstack`, then open it once) or another tool that works like Docker.

1. Run `npm run db:start`. The first time takes a few minutes. Restart `npm run dev` if it is already running. The script rewrites `.env.local` every time, so keep other local values in `.env`.
2. Run `npx supabase stop` when you're done. The data stays until the next start.

Change the structure only with migrations: `npx supabase migration new <name>` creates one, and `npx supabase db reset` rebuilds the local database from all of them. Every table created in or moved to the `public` schema gets row level security, which can't be turned off there, and nothing can reach a new table or function through Supabase's API until it is granted. Grant `service_role` what the server code needs in the same migration.

Visits and blocked times share the table `calendar_entries`, which refuses overlaps between blocked times and requested or confirmed visits. `GET /api/free-times` reads it and answers only with the times when the chosen services fit.

`POST /api/visit-requests` checks a request again and saves it with the database function `request_visit`. The function handles one request at a time, so the limit per client and double sending can't be raced. A request holds its time until `expires_at`. Nothing has to run at that moment: whoever reads the calendar ignores expired requests, and the function marks those in its way as `expired`. What the client chose and wrote is in `visits`, apart from the calendar, and the personal columns can be emptied while the visit stays.

`/api/panel/visits` lists the upcoming visits for the panel and takes Klaudia's answers. The database functions `confirm_request` and `decline_request` answer only a request that still holds its time. Confirming can change the length, and a visit that would reach another one is refused. `visits.in_booksy` remembers which confirmed visits Klaudia has already blocked in Booksy.

Tests of the API routes sit next to them and can set the clock with `vi.setSystemTime()`. That doesn't change `now()` in the database, so pass the time from the server code when it matters.

### Previews

A preview runs a branch on Cloudflare with the test project's database. Once set up as below, it never gets the secrets of the live site. Don't use `wrangler versions upload` for this: its links run with the live site's secrets.

Set up once, after `npx wrangler login` and `npx supabase login`:

1. Copy the project URL and a secret key (`sb_secret_...`) of the **test** project from **Settings > API Keys** in Supabase.
2. Copy the URL and run `pbpaste | npx wrangler preview base-config secret put SUPABASE_URL`, then copy the key and run `pbpaste | npx wrangler preview base-config secret put SUPABASE_SECRET_KEY`. Don't copy anything else in between. Only previews created afterwards get them.
3. Run `npx supabase link` and choose the test project.
4. In the Cloudflare dashboard, open the Worker and go to **Settings > Build > Branch control**. If it offers to set up Worker Previews, accept it or clear **Enable Preview Builds**. Until then, every pushed branch can get a preview with the live site's secrets. The switch to Worker Previews can't be undone.

For each preview:

1. Run `npx supabase db push --remote` if the branch has new migrations.
2. Run `npm run build` and `npx wrangler preview`, and open `/api/status` at the address it prints.
3. To see the CPU time of a request, open the Worker in the Cloudflare dashboard, then **Previews**, the preview and **Observability**, and look for `$workers.cpuTimeMs` in the log of the request. The free plan allows 10 ms per request.

## Email

`sendEmail` in `src/lib/email.server.ts` sends from a Gmail account through Gmail's SMTP server with [worker-mailer](https://github.com/zou-yu/worker-mailer), which uses the Workers [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/). The address and an app password of that account are secrets, so changing the account needs no code change. Replies go to the same address. A failed email is logged with the reason and never with the password or an address. The tests replace the sockets with a connection to a mail server of their own and never reach Gmail.

Set up the Gmail account that sends the emails, signed in to it:

1. Turn on [2-Step Verification](https://support.google.com/accounts/answer/185839): open [myaccount.google.com/signinoptions/two-step-verification](https://myaccount.google.com/signinoptions/two-step-verification) and follow the steps.
2. Create an [app password](https://support.google.com/accounts/answer/185833): open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), enter a name such as `Cloudea website`, select **Create** and copy the password it shows. Work and school accounts and accounts with Advanced Protection can't create one.

Add the secrets for previews, one at a time:

1. Copy the Gmail address and run `pbpaste | npx wrangler preview base-config secret put GMAIL_ADDRESS`.
2. Copy the app password and run `pbpaste | tr -d ' ' | npx wrangler preview base-config secret put GMAIL_APP_PASSWORD`. Google shows it in groups of four, and `tr` removes the spaces.

Don't copy anything else in between. Only previews created afterwards get them. With `GMAIL_ADDRESS` and `GMAIL_APP_PASSWORD` in `.env`, `npm run dev` sends real emails from your computer, so leave them out unless you mean to.

Switching to another account, such as the salon's, means replacing both secrets: for previews as above, and later for the live site. The app password stops working when that account's Google password changes, and a new one is needed.

`request_visit`, `confirm_request` and `decline_request` record the emails about a visit in `visit_emails`, in the same transaction as the change. `sendVisitEmails` sends them after the response. An email is claimed with `claimed_at` before it is sent, so it can't go out twice, and gets `sent_at` afterwards. If sending fails, `claimed_at` is emptied again and the email waits for a retry. An old `claimed_at` without `sent_at` means the Worker stopped halfway, and the email may have arrived. Klaudia's emails go to the addresses in `PANEL_EMAILS`.

To try `sendEmail` alone on a preview, add a `POST` route that calls it without committing the route, run `npm run build` and `npx wrangler preview --name email-test`, and send `curl -X POST` to the route at the address it prints. Read its CPU time as in step 3 under [Previews](#previews). Then remove the route and run `npx wrangler preview delete --name email-test`, because preview addresses are public.

## Signing in

Clients and the salon confirm their email address with a one-time code from [Supabase Auth](https://supabase.com/docs/guides/auth/auth-email-passwordless). The browser talks only to our own routes, and the session stays in `HttpOnly` cookies. In a server route, `readSession()` returns the signed-in user, or nothing. `src/start.ts` refuses every `POST` from another site.

`/admin` opens only for the addresses in `PANEL_EMAILS`, separated by commas. Every panel route needs `middleware: [panelOnly]`. To open the panel locally, add `PANEL_EMAILS` to `.env` and restart `npm run dev`. Never commit the real addresses.

Locally no email leaves your computer: read the codes at [127.0.0.1:54324](http://127.0.0.1:54324). Every address can send a booking request there, even before booking opens. After a change in `supabase/config.jsonc` or the template, run `npx supabase stop` and `npm run db:start`.

Set up an online project by hand in the Supabase dashboard, under **Authentication**. The settings match `supabase/config.jsonc`:

1. **Emails > SMTP Settings**: turn on custom SMTP. Sender email and username: the Gmail address. Sender name: `Cloudea Nail Studio`. Host: `smtp.gmail.com`. Port: `465`. Password: the app password from [Email](#email), without spaces. Do this first, because new free projects can't change the templates without it.
2. **Emails > Templates**: in both **Confirm sign up** and **Magic link or OTP**, paste the subject from `supabase/config.jsonc` and the whole of `supabase/templates/sign-in-code.html`. New clients get the first one, returning clients the second.
3. **Sign In / Providers > Email**: keep it on, turn on **Confirm email**, and set the code to expire after `600` seconds and to have `8` digits. Sign-ups must stay allowed.
4. **Emails > SMTP Settings**: set the minimum interval between two emails to one address to `60` seconds.
5. **Rate Limits**: allow `30` emails per hour, keep the other limits, and turn on **Enable IP address forwarding**. Without it, all visitors share the limits meant for one.

Add the panel addresses for previews: copy them, separated by a comma, and run `pbpaste | npx wrangler preview base-config secret put PANEL_EMAILS`. Only previews created afterwards get them.

## Releasing

Work lands on `dev`. Every push to `main` goes live: Cloudflare builds it and runs `npx wrangler deploy`, which uploads the Worker together with the prerendered pages.

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and merge it back.
2. Open a pull request from `dev` into `main` and merge it once its check has passed.
3. Publish a GitHub release from `main`, tagged `vX.Y.Z`.
