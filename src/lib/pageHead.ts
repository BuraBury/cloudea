import { siteUrl } from '../data/links.ts'
import type { PageMeta } from '../data/meta.ts'

export function pageHead({ path, title, description }: PageMeta) {
  const address = new URL(path, siteUrl).href

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: address },
    ],
    links: [{ rel: 'canonical', href: address }],
  }
}
