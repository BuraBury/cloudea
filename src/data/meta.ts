import { carePath, policyPath } from './links.ts'

export type PageMeta = { path: string; title: string; description: string }

export const notFoundTitle = 'Nie znaleziono strony | Cloudea Nail Studio'

export const homeMeta: PageMeta = {
  path: '/',
  title: 'Cloudea Nail Studio',
  description:
    'Stylizacja paznokci: stylizacja żelowa, zdobienia, manicure i pedicure. Zobacz cennik i galerię, umów wizytę przez Booksy.',
}

export const careMeta: PageMeta = {
  path: carePath,
  title: 'Nail care | Cloudea Nail Studio',
  description:
    'Jak dbać o paznokcie po manicure: codzienne nawyki, czego unikać i kiedy umówić kolejną wizytę.',
}

export const policyMeta: PageMeta = {
  path: policyPath,
  title: 'Regulamin | Cloudea Nail Studio',
  description: 'Regulamin świadczenia usług salonu Cloudea w Zgorzelcu.',
}
