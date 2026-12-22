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

Built with React, TypeScript, [TanStack Start](https://tanstack.com/start) and Tailwind CSS. Runs on Cloudflare Workers, with [Supabase](https://supabase.com/docs) as the database.

## Getting started

You need [OrbStack](https://orbstack.dev) or another tool that works like Docker for the local database.

```sh
nvm install
npm install
npm run db:start
npm run dev
```

npm refuses to run on any Node version other than the one in `.nvmrc`. When upgrading Node, change `.nvmrc`, `devEngines` and `packageManager` together, or the Cloudflare deploy can fail.

| Script               | What it does                                                                         |
| -------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`        | Runs the site and its server code locally                                            |
| `npm run check`      | Checks formatting, lint and types, runs the tests and builds. Run it before you push |
| `npm run format`     | Formats everything                                                                   |
| `npm run build`      | Builds the Worker and prerenders the pages into `.cloudflare/output`                 |
| `npm run preview`    | Serves the finished build locally                                                    |
| `npm run cf-typegen` | Updates the Worker's types after a change in `cloudflare.config.ts`                  |
| `npm run db:start`   | Starts the local database and replaces `.env.local` with its address and keys        |
| `npm run db:types`   | Updates `src/lib/database.types.ts` after a new migration is applied                 |
| `npm run deploy`     | Builds and deploys straight to the live site                                         |

Add dependencies with plain `npm install <package>`, which saves the exact version. Their install scripts are blocked: review a new one with `npm install-scripts ls`, then approve or deny it.

## Where to change things

| What                      | Where                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Texts and page titles     | `src/i18n/locales`                                                                        |
| Photos                    | `src/assets/gallery`, listed in `src/data/gallery.ts` and described in `src/i18n/locales` |
| Prices, links, policies   | `src/data`                                                                                |
| Opening booking to all    | `bookingIsPublic` in `src/data/links.ts`                                                  |
| Booking rules             | `src/lib/bookingRules.ts`                                                                 |
| Limits and reminders      | `src/lib/visitRules.ts`                                                                   |
| Opening hours             | `src/lib/calendarRules.ts`                                                                |
| Components                | `src/components`, with those of one feature in `booking`, `panel` and `gallery`           |
| Page sections             | `src/sections`                                                                            |
| Colours, spacing and type | `src/index.css`                                                                           |
| Routes                    | `src/routes`, matched to their addresses in `vite.config.ts`                              |
| Klaudia's panel           | `src/pages/AdminPage.tsx`, with its rules in `src/lib/panelRules.ts`                      |
| Tour of the panel         | `src/components/panel/tourSteps.tsx`, shown once per account                              |
| Photos in a request       | `src/lib/photoRules.ts`, with the shrinking in `src/lib/shrinkPhoto.ts`                   |
| Emails about a visit      | `src/lib/visitEmails.ts`, with the look in `src/lib/emailLayout.ts`                       |
| Email with the code       | `supabase/templates/sign-in-code.html`                                                    |
| Logo and fonts in emails  | `public/email`. Sent emails load them, so keep the file names                             |
| Database structure        | `supabase/migrations`                                                                     |

A new page needs its address, without `/de`, in both `routes` and `prerenderedPaths` in `vite.config.ts`.

## Local settings

`npm run db:start` rewrites `.env.local`, so keep your own values in `.env`. Never commit either file.

- **Panel:** set `PANEL_EMAILS` to the addresses that may open `/admin`, separated by commas. They also get the emails about new requests.
- **Emails:** sign-in codes arrive in the test inbox at [127.0.0.1:54324](http://127.0.0.1:54324). Emails about visits are sent only with `GMAIL_ADDRESS` and `GMAIL_APP_PASSWORD` set, and then really go out, so book with an address of your own, such as `you+client@gmail.com`.
- **Bot check:** everywhere except the live site, the form uses Cloudflare's [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), which always pass. If no code is sent locally, run `npm run db:start` again to add the test secret.

## Database

Change the structure only with migrations. `npx supabase migration new <name>` creates one, `npx supabase migration up` applies it, and `npx supabase db reset` rebuilds the local database and deletes its data. Then update the types with `npm run db:types`.

New tables and functions can't be reached until the migration grants `service_role` what the server code needs. Only `src/lib/supabase.server.ts` may use the secret key.

Names, phone numbers and emails are kept only in `clients`, and every visit points to one until its client is removed. A visit's length is the time between its start and end in `calendar_entries`.

`forget_clients` removes a client's details, messages, recorded emails and sign-in account, for the hourly job and for the panel. Whatever else is ever stored about clients has to be removed there too, as the privacy page promises.

Whoever reads the calendar must ignore requests past `expires_at`, because nothing changes their status at that moment.

## Photos in a request

The browser shrinks the photos, which also removes the location, and uploads them straight to Supabase when the client sends the request. The server only gives out the upload links, so photos don't use up its CPU time. The files are in the private bucket `visit-photos`, which refuses files over 2 MB or not marked as JPEG, each named after its `id` in `visit_photos`. `/api/visit-photos/<id>` checks who is asking and leads to a link that works for 60 seconds.

Never delete files with SQL, because that leaves them in storage. A row without `entry_id` belongs to no request: the hourly job removes its file and then the row after a day, or right away when `account_id` is empty too. A row younger than 3 hours stays until the next run, because its upload link may still work.

## Emails

The database functions that save a request, an answer or a changed visit also record its emails in `visit_emails`, and the server sends them afterwards. What is left waits for the hourly job.

| `claimed_at` | `sent_at` | `gave_up_at` | The email                                                                   |
| ------------ | --------- | ------------ | --------------------------------------------------------------------------- |
| empty        | empty     | empty        | waits, unless it is outdated, such as a reminder for a cancelled visit      |
| set          | empty     | empty        | is being sent                                                               |
| set          | set       | empty        | was sent                                                                    |
| empty        | empty     | set          | failed 24 times and is not tried again                                      |
| set          | empty     | set          | may have arrived, so look in Gmail's sent folder before you send it by hand |

## Hourly job

`src/server.ts` runs `src/lib/hourlyJob.server.ts` every hour, by the cron trigger in `cloudflare.config.ts`. It removes the data of clients whose last visit was 12 months ago, expires old requests, records the reminders that are due, sends two waiting emails and removes photos that were never sent. More emails could exceed the free plan's 10 ms of CPU time, so the others follow an hour later.

- **Try it locally:** open `/cdn-cgi/local/scheduled` on the development server. It never runs there by itself. With Gmail set up in `.env`, it sends real emails about the visits in your local database.
- **Find problems:** set up the [monitor](#monitor) to hear about them, and search the Worker's **Observability** in the Cloudflare dashboard for `hourly job` or `Email`. The number in the log is the `id` in `visit_emails`.

## Alerts

The hourly job tells an outside monitor whether everything worked. A failed email about a visit or a sign-in code that could not be sent is reported at once. The monitor sends an alert when it hears about a failure, or when the hourly job stops reporting. It gets no details, so look for the cause in the Worker's **Observability**.

An alert means that something needs a look. After the next hourly run without problems, the monitor shows the check as working again. Emails that failed are tried again every hour, but one that may have arrived is not, so check the log even then.

## Online setup

### Gmail

1. Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification) for the account that sends the emails.
2. Create an [app password](https://myaccount.google.com/apppasswords). It stops working when the account's Google password changes.

Switching to another account means replacing `GMAIL_ADDRESS`, `GMAIL_APP_PASSWORD` and the SMTP settings in Supabase.

### Supabase Auth

Set these by hand in the dashboard, under **Authentication**. They match `supabase/config.jsonc`.

1. **Emails > SMTP Settings**, first, because new free projects can't change the templates without it: custom SMTP with host `smtp.gmail.com`, port `465`, the Gmail address as sender and username, `Cloudea Nail Studio` as sender name, the app password without spaces, and at least `60` seconds between two emails to one address.
2. **Emails > Templates**: in both **Confirm sign up** and **Magic link or OTP**, paste the subject from `supabase/config.jsonc` and the whole of `supabase/templates/sign-in-code.html`.
3. **Sign In / Providers > Email**: on, with **Confirm email**, codes of `8` digits that expire after `600` seconds, and sign-ups allowed.
4. **Rate Limits**: `30` emails per hour, and **Enable IP address forwarding** on. Without it, all visitors share the limits meant for one.

### Turnstile

Turnstile keeps bots from requesting sign-in codes. Without its keys, nobody can sign in on the live site.

1. In the Cloudflare dashboard, under **Turnstile**, add a widget in **Managed** mode with the hostname `cloudea-nails.com`, which covers `www` too.
2. Put its site key in `turnstileSiteKey` in `src/data/links.ts`. It is public.
3. Run `npx cf workers secrets update TURNSTILE_SECRET_KEY --worker cloudea --type secret_text` and paste the secret key.

Leave Supabase's own CAPTCHA protection off: a token works only once, and the server already uses it.

### Monitor

Without it, nothing sends alerts. The free plan of [Healthchecks.io](https://healthchecks.io) is enough.

1. Create a check with a **Simple** schedule, a period of `1 hour` and a grace time of `2 hours`. The grace time lets a single missed run pass, and reported failures don't wait for it.
2. Under **Integrations**, make sure the alerts go to an address that isn't the Gmail account that sends the emails.
3. Run `npx cf workers secrets update MONITOR_URL --worker cloudea --type secret_text` and paste the check's ping URL. Keep it secret, because anyone who has it can send false reports.

Leave `MONITOR_URL` out of `.env` and the previews, so that tests on them don't raise the alarm.

### Previews

A preview runs a branch on Cloudflare with the **test** database. Don't use `cf workers versions create` for this: its links run with the live site's secrets.

Set up once, after `npx cf auth login`, `npx wrangler login` and `npx supabase login`. Wrangler is only needed here, because `cf` can't set the secrets of previews yet:

1. In the Cloudflare dashboard, open the Worker and go to **Settings > Build > Branch control**. Accept Worker Previews if offered, or clear **Enable Preview Builds**. Until then, every pushed branch can get a preview with the live site's secrets. The switch to Worker Previews can't be undone.
2. Run `npx supabase link` and choose the test project.
3. For each of `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `GMAIL_ADDRESS`, `GMAIL_APP_PASSWORD` and `PANEL_EMAILS`, copy the value and run `pbpaste | tr -d ' ' | npx wrangler preview base-config secret put <name> --worker-name cloudea`. Only previews created afterwards get them.
4. Run `echo 1x0000000000000000000000000000000AA | npx wrangler preview base-config secret put TURNSTILE_SECRET_KEY --worker-name cloudea`. This public test key lets everyone through, so remove previews you no longer need.

For each preview:

1. Run `npx supabase db push --remote` if the branch has new migrations.
2. Run `npx cf previews deploy` and open `/api/status` at the address it prints. It answers 200 when the database works.
3. Check `$workers.cpuTimeMs` in the preview's **Observability** in the Cloudflare dashboard. The free plan allows 10 ms per request.

Cron triggers never run in a preview.

Preview addresses are public. Remove one with `npx cf previews delete <name> --worker cloudea`.

## Dependency updates

[Renovate](https://docs.renovatebot.com) opens pull requests with updates into `dev` early on Monday mornings, as set in `renovate.json`. GitHub merges each one by itself once its check passes, major versions included. Nothing goes live before the next release.

- **Dependency Dashboard:** this GitHub issue lists all updates. Use it to see what is waiting or to trigger one early, which also skips the 3 days below.
- **A failing pull request** stays open until someone fixes or closes it.
- **Node and npm** share one pull request. The install fails with any npm other than the one that comes with Node, so Renovate takes npm's version from Node's release list.
- **New versions of npm packages** wait 3 days, so that harmful ones can be found and removed first.

After changing `renovate.json`, run `npx --package renovate -- renovate-config-validator --strict`.

## Releasing

Work lands on `dev`. Every push to `main` goes live.

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and merge it back.
2. If there are new migrations, run `npx supabase db push --remote=<ref>` with the live project's ref, before the merge puts the new code online. The code that is still live has to keep working with them.
3. Open a pull request from `dev` into `main` and merge it once its check has passed.
4. Publish a GitHub release from `main`, tagged `vX.Y.Z`.
