import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Fills in %VITE_VERSION% in index.html.
  define: { 'import.meta.env.VITE_VERSION': JSON.stringify(pkg.version) },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
