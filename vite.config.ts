import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.VITE_VERSION': JSON.stringify(pkg.version),
  },
  test: {
    dir: './src',
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
