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

Built with React, TypeScript, Vite and Tailwind CSS. Hosted on Cloudflare.

## Getting started

Run `nvm install` first: it installs the exact Node version from `.nvmrc` if needed and switches to it. npm refuses to run on any other version.

When upgrading Node, change `.nvmrc`, `devEngines` and `packageManager` together, or the Cloudflare deploy can fail.

Install scripts of dependencies are blocked by default. If npm warns about a new one, review it with `npm install-scripts ls` and decide with `npm install-scripts approve <package>` or `npm install-scripts deny <package>`.

```sh
npm install
npm run dev
```

Run `npm run check` before you push: it checks the formatting, lint and types, runs the tests and builds. The same checks run on every pull request.

## Where to change things

| What                      | Where                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Texts and page titles     | `src/i18n/locales`                                                                        |
| Photos                    | `src/assets/gallery`, listed in `src/data/gallery.ts` and described in `src/i18n/locales` |
| Prices, links and policy  | `src/data`                                                                                |
| Page sections             | `src/sections`                                                                            |
| Colours, spacing and type | `src/index.css`                                                                           |

Dependencies use exact versions. Add one with plain `npm install <package>`, and `.npmrc` makes sure the exact version is saved.

## Releasing

Work lands on `dev`. Every push to `main` goes live.

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and merge it back.
2. Open a pull request from `dev` into `main` and merge it once its check has passed.
3. Publish a GitHub release from `main`, tagged `vX.Y.Z`.
