# Cloudea Nail Studio

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png">
    <img src="docs/logo-light.png" alt="Cloudea Nail Studio logo" width="480">
  </picture>
</p>

Website for Cloudea Nail Studio: a single page in Polish and German, with
booking on Booksy.

**Live site:** [cloudea-nails.com](https://cloudea-nails.com)

Built with React, TypeScript, Vite and Tailwind CSS.

## Run it

Needs Node 26.

    npm install
    npm run dev      # http://localhost:5173
    npm run check    # format check, lint, tests and build
    npm run format   # reformat the code

## Common changes

- **Prices:** `src/data/services.ts`. A new service also needs its name under
  `services.item` in both language files.
- **Address and links:** `src/data/links.ts`.
- **Texts:** `src/i18n/locales/pl.json` and `de.json`. Both need the same keys.
- **Gallery photos:** add the file to `src/assets/gallery`, list it in
  `src/sections/Gallery.tsx` and describe it under `gallery.photo` in both
  language files.
- **Colours and fonts:** the `@theme` block in `src/index.css`.

## Releases

Work happens on `dev`. `main` is production and only changes with a release.

To release, merge `dev` into `main` with a pull request titled like
`Release v1.3.0`. Everything else is automatic: the `release` workflow uses
[semantic-release](https://semantic-release.gitbook.io/) to read the commit
messages since the last release, then sets the version, commits it to `main`,
tags it like `v1.3.0`, publishes a GitHub release with notes grouped by type,
and merges `main` back into `dev`. Pull `dev` afterwards.

Commit messages follow
[Conventional Commits](https://www.conventionalcommits.org/):
`<type>(<scope>): <description>`, for example
`fix(header): keep the status bar grey on iOS Safari`. The type decides the
next version:

| Commits since the last release                     | Next version |
| :------------------------------------------------- | :----------- |
| `feat!:`, `fix!:` or a `BREAKING CHANGE:` footer   | `2.0.0`      |
| at least one `feat`                                | `1.3.0`      |
| anything else: `fix`, `perf`, `refactor`, `chore`… | `1.2.4`      |

Every release gets a version and a GitHub release, even one with only
`refactor` or `chore` commits. A commit whose message doesn't follow the
format is left out of the version and the notes.

Every push to `main` goes live: Cloudflare builds it and runs
`npx wrangler deploy` with the settings in `wrangler.jsonc`. The release
commit is a second push, so the version on the page catches up a minute or
two after the merge.

The live version is in the page source, in `<meta name="version">`.
