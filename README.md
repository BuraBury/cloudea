# Cloudea Nail Studio

<p align="center">
  <img src="docs/logo.png" alt="Cloudea Nail Studio logo" width="480">
</p>

Website for Cloudea Nail Studio, a nail studio at Armii Krajowej 96,
59-900 Zgorzelec. It is a single page in Polish and German. Booking happens on
[Booksy](https://booksy.com/pl-pl/dl/show-business/367646); there is no backend.

## What's on the page

- **Home:** a full-screen nail photo under a dark veil with the line "Czasem
  wystarczy nowa _stylizacja_".
- **O mnie / Über mich:** the stylist's portrait and a short introduction, then
  a circle of six reasons to book that appear one by one while scrolling.
- **Usługi / Leistungen:** the whole price list as outlined pills, with the notes
  in a speech bubble.
- **Galeria / Galerie:** a ribbon of photos flowing from left to right. A click
  opens a photo full screen; arrows, keyboard and swipe change it.
- **Kontakt:** address, Instagram, Facebook and booking.

The booking button stays pinned while scrolling, inside a slowly turning ring
of text ("Życie nie jest idealne. Twoje paznokcie mogą.").

The look follows the studio's Instagram posts: near-black and ivory, burgundy
only for thin lines and dots (it is too dark for text), Playfair Display for
headings, Pinyon Script for one word, Montserrat for body text and labels in
wide-spaced capitals, and a faint film grain over the page. Motion is slow
fades, never bounces, and stops for visitors who prefer reduced motion.

## Built with

React, TypeScript, Vite, Tailwind CSS, Motion (animation), react-i18next
(languages) and React Router. Tests use Vitest and Testing Library.

## Run it

Needs Node 26 (see `.nvmrc`).

    npm install
    npm run dev

The site is then at <http://localhost:5173>.

## Checks

    npm run check    # format check, lint, tests and build
    npm run format   # reformat the code

`check` stops at the first step that fails, so make sure it reaches the end.

## Branches and releases

Development happens on `dev`: start feature branches from it and open pull
requests into it. `main` is production and only changes with a release.

The version is in `package.json`. Raise the last number for a fix, price, photo
or text, the middle one for a new section or feature, and the first one for a
redesign. The first public version is 1.0.0.

To release:

1. On a branch from `dev`, run `npm version <number> --no-git-tag-version`, then
   merge it into `dev`.
2. Merge `dev` into `main` with a pull request.
3. Publish a GitHub release from `main`, tagged with `v` and the number, such as
   `v1.0.0`, and list what changed.

To see which version is online, open the page source and look for
`<meta name="version">`.

## Where things are

    src/
    ├── sections/     one file per part of the page
    ├── components/   header, dialog, photo viewer, buttons and so on
    ├── data/         prices, links, address and menu sections
    ├── i18n/         language setup and the texts
    ├── assets/       logo and photos
    ├── hooks/        scroll animation
    ├── lib/          price and date formatting
    ├── pages/        home and not-found
    └── index.css     colours and the styles Tailwind classes don't cover

## Common changes

- **A price:** edit `src/data/services.ts`. A new service also needs its name in
  every language file, under `services.item`.
- **Address or social links:** `src/data/links.ts`. The names shown next to the
  social icons are in `src/sections/Contact.tsx`.
- **A gallery photo:** put it in `src/assets/gallery` (square works best), add it
  to the list in `src/sections/Gallery.tsx`, and describe it under
  `gallery.photo` in every language file. With fewer than six photos, check that
  the ribbon still fills a wide screen.
- **Colours and fonts:** the `@theme` block at the top of `src/index.css`.
  Photos get the shared dark veil with the `photo-veil` class; small labels in
  wide-spaced capitals use `spaced`.

## Languages

Texts are in `src/i18n/locales` (`pl.json`, `de.json`), not in components; brand
names and the address are the exception. A test fails if the two files don't have
the same keys.

A visitor gets the language they picked before, otherwise their browser's Polish
or German, otherwise Polish. To add one, create its file and register it in
`src/i18n/index.ts`.

Prices are always in PLN, formatted for the chosen language by
`src/lib/format.ts`.

## Before going live

- Have the German text proofread.
- Confirm permission to publish the photos.
- Check the price list against Booksy.
- Test on real phones and in Safari.
