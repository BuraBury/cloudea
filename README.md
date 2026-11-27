# Cloudea Nails Studio

<p align="center">
  <img src="docs/logo.png" alt="Cloudea Nail Studio logo" width="480">
</p>

Website for Cloudea Nails Studio, a nail studio at Armii Krajowej 96,
59-900 Zgorzelec. It is a single page in Polish and German. Booking happens on
[Booksy](https://booksy.com/pl-pl/dl/show-business/367646); there is no backend.

## What's on the page

- **Home:** the studio name around the stylist's portrait, with scroll movement
  and floating glitter.
- **O mnie / Über mich:** a short introduction.
- **Usługi / Leistungen:** the price list by category, with a chart explaining
  the S, M and L lengths.
- **Galeria / Galerie:** a ribbon of photos flowing from left to right. A click
  opens a photo full screen; arrows, keyboard and swipe change it.
- **Kontakt:** address, Instagram, Facebook and booking.

The booking button stays pinned while scrolling.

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
- **Colours:** the `@theme` block at the top of `src/index.css`. The names
  (`cream`, `ink`, `brown`, `taupe`) are from an earlier design and no longer
  describe the colours.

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
- Confirm the studio's name: the page says "Nails Studio", while the logo and
  Booksy say "Nail Studio".
- Confirm permission to publish the photos and the length chart.
- Check the price list against Booksy.
- Test on real phones and in Safari.
