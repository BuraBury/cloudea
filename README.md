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
- `src/sections`: one file per section of the page, built from `Section` and
  `SectionHeading`.
- `src/components`: the building blocks of the page. `BookingLink` is the
  link to Booksy, underlined or filled. Links that leave the site use
  `ExternalLink`, which opens a new tab and tells screen readers so.
- `src/assets/gallery`: the gallery photos. List a new one in
  `src/data/gallery.ts` and describe it under `gallery.photo` in both
  language files.
- `src/data/links.ts`: the booking and social media links, and the address.
- `src/lib/pearlAnimation.ts`: the WebGL mother-of-pearl animation.
- `src/i18n/locales`: all texts, in Polish and German.
- `src/index.css`: the design tokens. `gutter` is the space at the sides of the
  page, `section` the space above and below a section and `page` the widest the
  content gets. Text uses Tailwind's sizes, plus `heading` and `label`.
- Colours: beige is the main one, blue the secondary one and brown the text and
  the logo. Dark brown is for the contact and photo viewer backgrounds, the
  gallery heading and the filled button's text. Grey is only for the outlines in
  the price list.

Visitors who prefer reduced motion see a still frame of the animation, and
browsers without WebGL see a pearl gradient.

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
