import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { index, rootRoute, route } from '@tanstack/virtual-file-routes'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }
import { bookingPath, carePath, panelPath, policyPath, privacyPath } from './src/data/links.ts'
import { languageCodes } from './src/i18n/languages.ts'
import { pathIn } from './src/i18n/paths.ts'

const routes = rootRoute('__root.tsx', [
    route('/{-$language}', 'language.tsx', [
        index('home.tsx'),
        route(carePath, 'nail-care.tsx'),
        route(policyPath, 'policy.tsx'),
        route(privacyPath, 'privacy.tsx'),
        route(bookingPath, 'booking.tsx'),
    ]),
    route('/api/status', 'api/status.ts'),
    route('/api/free-times', 'api/free-times.ts'),
    route('/api/visit-requests', 'api/visit-requests.ts'),
    route('/api/visit-photos', 'api/visit-photos.ts'),
    route('/api/visit-photos/$id', 'api/visit-photo.ts'),
    route('/api/sign-in-code', 'api/sign-in-code.ts'),
    route('/api/sign-in', 'api/sign-in.ts'),
    route('/api/sign-out', 'api/sign-out.ts'),
    route('/api/session', 'api/session.ts'),
    route(panelPath, 'admin.tsx'),
    route('/api/panel/visits', 'api/panel-visits.ts'),
    route('/api/panel/visit-changes', 'api/panel-visit-changes.ts'),
    route('/api/panel/clients', 'api/panel-clients.ts'),
    route('/api/panel/client-removals', 'api/panel-client-removals.ts'),
    route('/api/panel/tour', 'api/panel-tour.ts'),
    route('/api/panel/blocks', 'api/panel-blocks.ts'),
    route('/api/panel/hours', 'api/panel-hours.ts'),
])

const prerenderedPaths = ['/', carePath, policyPath, privacyPath, bookingPath].flatMap((path) =>
    languageCodes.map((language) => pathIn(language, path)),
)

const serverTests = ['**/server.test.ts', '**/*.server.test.ts', '**/routes/api/*.test.ts']

const hideTextUntilFontLoads = {
    name: 'font-display-block',
    enforce: 'pre' as const,
    transform: (code: string, id: string) =>
        id.includes('@fontsource')
            ? code.replaceAll('font-display: swap', 'font-display: block')
            : null,
}

export default defineConfig(({ mode }) => ({
    plugins: [
        mode !== 'test' && cloudflare({ viteEnvironment: { name: 'ssr' } }),
        tanstackStart({
            router: { virtualRouteConfig: routes },
            server: { build: { inlineCss: true } },
            prerender: {
                enabled: true,
                autoSubfolderIndex: false,
                autoStaticPathsDiscovery: false,
                crawlLinks: false,
            },
            pages: prerenderedPaths.map((path) => ({ path })),
        }),
        react(),
        tailwindcss(),
        hideTextUntilFontLoads,
    ],
    define: {
        'import.meta.env.VITE_VERSION': JSON.stringify(pkg.version),
    },
    test: {
        dir: './src',
        projects: [
            {
                extends: true,
                test: {
                    name: 'browser',
                    environment: 'jsdom',
                    setupFiles: './src/test/setup.ts',
                    exclude: serverTests,
                },
            },
            {
                extends: true,
                test: {
                    name: 'server',
                    environment: 'node',
                    // These tests use a real database, which is slow on GitHub's machines.
                    testTimeout: 15_000,
                    setupFiles: './src/test/answerBotChecks.ts',
                    include: serverTests,
                    env: loadEnv(mode, process.cwd(), 'SUPABASE_'),
                    // worker-mailer's CommonJS build would load cloudflare:sockets past vi.mock
                    server: { deps: { inline: ['worker-mailer'] } },
                    alias: {
                        'worker-mailer': 'worker-mailer/dist/index.mjs',
                        'cloudflare:workers': `${import.meta.dirname}/src/test/backgroundWork.ts`,
                        'cloudflare:sockets': `${import.meta.dirname}/src/test/noSockets.ts`,
                    },
                },
            },
        ],
    },
}))
