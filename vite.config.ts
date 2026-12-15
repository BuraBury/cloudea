import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { index, rootRoute, route } from '@tanstack/virtual-file-routes'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }
import { carePath, policyPath } from './src/data/links.ts'

const routes = rootRoute('__root.tsx', [
  index('home.tsx'),
  route(carePath, 'nail-care.tsx'),
  route(policyPath, 'policy.tsx'),
  route('/api/hello', 'api/hello.ts'),
])

const prerenderedPaths = ['/', carePath, policyPath]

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
          exclude: ['**/server.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'server',
          environment: 'node',
          include: ['**/server.test.ts'],
        },
      },
    ],
  },
}))
