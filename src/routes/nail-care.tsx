import { createFileRoute } from '@tanstack/react-router'
import { careMeta } from '../data/meta.ts'
import { pageHead } from '../lib/pageHead.ts'
import CarePage from '../pages/CarePage.tsx'

export const Route = createFileRoute('/pielegnacja')({
  head: () => pageHead(careMeta),
  component: CarePage,
})
