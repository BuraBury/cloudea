# Cloudea Nails Studio

Booking web app for Cloudea Nails Studio. React, TypeScript, Vite and Tailwind.
The front end is being built first; there is no backend yet.

## Run it

Needs Node 26 (see `.nvmrc`).

    npm install
    npm run dev

## Checks

    npm run check    # format check, lint, tests and build
    npm run format   # reformat the code

## Languages

The site is Polish for now; English and German will follow. All visible text
goes in `src/i18n/locales`, never directly in components. Prices are always in
PLN; format them with `src/lib/format.ts`.
