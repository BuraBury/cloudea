import '@fontsource-variable/jost'
import '@fontsource/pinyon-script'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { siteUrl } from '../data/links.ts'
import { notFoundTitle } from '../data/meta.ts'
import { useVisitorLanguage } from '../hooks/useVisitorLanguage.ts'
import { i18nFor } from '../i18n'
import { ChooseLanguage } from '../hooks/useChooseLanguage.ts'
import '../index.css'
import NotFoundPage from '../pages/NotFoundPage.tsx'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'UTF-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1.0',
      },
      { name: 'version', content: import.meta.env.VITE_VERSION },
      { name: 'theme-color', content: '#e5e3da' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Cloudea Nail Studio' },
      { property: 'og:locale', content: 'pl_PL' },
      { property: 'og:image', content: `${siteUrl}/og-image.jpg` },
      { property: 'og:image:type', content: 'image/jpeg' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'Białe logo Cloudea na zdjęciu czarnych paznokci z panterką',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { title: notFoundTitle },
    ],
    links: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
  }),
  shellComponent: Shell,
  notFoundComponent: NotFoundPage,
})

function Shell({ children }: { children: ReactNode }) {
  const [language, chooseLanguage] = useVisitorLanguage()

  return (
    <I18nextProvider i18n={i18nFor[language]}>
      <ChooseLanguage value={chooseLanguage}>
        <html lang={language}>
          <head>
            <HeadContent />
          </head>
          <body>
            {children}
            <Scripts />
          </body>
        </html>
      </ChooseLanguage>
    </I18nextProvider>
  )
}
