import { createFileRoute } from '@tanstack/react-router'
import { policyMeta } from '../data/meta.ts'
import { pageHead } from '../lib/pageHead.ts'
import PolicyPage from '../pages/PolicyPage.tsx'

export const Route = createFileRoute('/regulamin')({
  head: () => pageHead(policyMeta),
  component: PolicyPage,
})
