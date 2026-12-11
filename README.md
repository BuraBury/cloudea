# Cloudea Nail Studio

<p align="center">
  <img src="docs/logo.png" alt="Cloudea Nail Studio logo" width="480">
</p>

Website for Cloudea Nail Studio in Zgorzelec: a single page in Polish and
German, with booking on
[Booksy](https://booksy.com/pl-pl/dl/show-business/367646).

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

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version` and
   merge it into `dev`. Raise the last number for a fix or new content, the
   middle one for a new feature, the first one for a redesign.
2. Merge `dev` into `main` with a pull request.
3. Publish a GitHub release from `main`, tagged like `v1.0.0`, listing what
   changed.

The live version is in the page source, in `<meta name="version">`.
