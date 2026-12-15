import '@fontsource-variable/jost'
import '@fontsource/pinyon-script'
import { createRootRoute, HeadContent, ScriptOnce, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { siteName, siteUrl } from '../data/links.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { i18nFor } from '../i18n'
import '../index.css'
import { keepScrollPosition } from '../lib/keepScrollPosition.ts'
import { notFoundTitle } from '../lib/pageHead.ts'
import NotFoundPage from '../pages/NotFoundPage.tsx'

export const Route = createRootRoute({
    head: ({ matches }) => ({
        meta: [
            { charSet: 'UTF-8' },
            {
                name: 'viewport',
                content: 'width=device-width, initial-scale=1.0',
            },
            { name: 'version', content: import.meta.env.VITE_VERSION },
            { name: 'theme-color', content: '#e5e3da' },
            { property: 'og:type', content: 'website' },
            { property: 'og:site_name', content: siteName },
            { property: 'og:image', content: `${siteUrl}/og-image.jpg` },
            { property: 'og:image:type', content: 'image/jpeg' },
            { property: 'og:image:width', content: '1200' },
            { property: 'og:image:height', content: '630' },
            { name: 'twitter:card', content: 'summary_large_image' },
            { title: notFoundTitle(matches.at(-1)!.pathname) },
        ],
        links: [
            { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon.png' },
            { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
            { rel: 'apple-touch-icon', href: '/icon.png' },
        ],
    }),
    shellComponent: Shell,
    notFoundComponent: NotFoundPage,
})

function Shell({ children }: { children: ReactNode }) {
    const language = useLanguage()

    return (
        <I18nextProvider i18n={i18nFor[language]}>
            <html lang={language}>
                <head>
                    <ScriptOnce>{`(${keepScrollPosition})()`}</ScriptOnce>
                    <HeadContent />
                </head>
                <body>
                    {children}
                    <Scripts />
                </body>
            </html>
        </I18nextProvider>
    )
}
