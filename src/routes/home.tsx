import { createFileRoute } from '@tanstack/react-router'
import { homeMeta } from '../data/meta.ts'
import { pageHead } from '../pageHead.ts'
import HomePage from '../pages/HomePage.tsx'

export const Route = createFileRoute('/')({
  head: () => pageHead(homeMeta),
  component: HomePage,
})
