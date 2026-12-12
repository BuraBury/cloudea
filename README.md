# Cloudea Nail Studio

<p align="center">
  <img src="public/favicon.svg" alt="Cloudea Nail Studio logo" width="120">
</p>

Website for Cloudea Nail Studio: a single page in Polish and German, with
booking on Booksy.

**Live site:** [cloudea-nails.com](https://cloudea-nails.com)

Built with React, TypeScript, Vite and Tailwind CSS. The build prerenders the
Polish page and the 404 page to HTML.

## Run it

Needs Node 26.

    npm install
    npm run dev      # http://localhost:5173
    npm run check    # format check, lint, tests and build
    npm run format   # reformat the code

## Where things are

- `src/pages/HomePage.tsx`: the order of the sections.
- `src/sections`: one file per section of the page.
- `src/components`: parts shared between sections.
- `src/data`: prices, links and the menu.
- `src/i18n/locales`: all texts, in Polish and German.
- `src/index.css`: colours, fonts and animations.

Animations are plain CSS, and the scroll effects use scroll-driven animations.
Browsers without them, and visitors who prefer reduced motion, see the same
content without the scroll effects.

## Common changes

- **Prices:** `src/data/services.ts`. A new service also needs its name under
  `services.item` in both language files.
- **Address and links:** `src/data/links.ts`.
- **Texts:** `src/i18n/locales/pl.json` and `de.json`. Both need the same keys.
- **Section order:** `src/pages/HomePage.tsx`, and the same order in
  `src/data/sections.ts` for the menu. About has to follow Gallery, as it slides
  over the pinned gallery, and Contact has to follow About, as it slides over
  the end of it.
- **Gallery photos:** add the file to `src/assets/gallery`, list it in
  `src/sections/Gallery.tsx` and describe it under `gallery.photo` in both
  language files.
- **Logo:** `src/components/Logo.tsx` on the page, `public/favicon.svg` in the
  browser tab and `public/og-image.jpg` in link previews.
- **Colours and fonts:** the `@theme` block in `src/index.css`.

## Releases

Work happens on `dev`. `main` is production and only changes with a release.

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and
   merge it into `dev`. Raise the last number for a fix or new content, the
   middle one for a new feature, the first one for a redesign.
2. Merge `dev` into `main` with a pull request.
3. Publish a GitHub release from `main`, tagged like `v1.0.0`, listing what
   changed.

Every push to `main` goes live: Cloudflare builds it and runs
`npx wrangler deploy` with the settings in `wrangler.jsonc`.

The live version is in the page source, in `<meta name="version">`.

### The next major version

The next major version is built on `next`, alongside the official one. Every push
to `next` goes live on [beta.cloudea-nails.com](https://beta.cloudea-nails.com)
as its own Worker, `cloudea-beta`, deployed with
`npx wrangler deploy --env beta`. `public/_headers` keeps the beta out of search
engines.

- Work on the next version branches from `next` and merges back into it.
- Fixes for the official site still go through `dev`. After each release, merge
  `dev` into `next`.
- Versions on `next` look like `4.0.0-beta.1`. Their GitHub releases are marked
  as pre-releases.

When it is ready, set the final version on `next`, merge it into `dev` and
release as above. Then delete `next`, the `cloudea-beta` Worker and the beta
settings.
