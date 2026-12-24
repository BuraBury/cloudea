import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/server.ts' with { type: 'cf-worker' }

export default defineConfig({
    worker: {
        name: 'cloudea',
        entrypoint,
        compatibilityDate: '2026-12-08',
        compatibilityFlags: ['nodejs_compat'],
        triggers: [triggers.scheduled({ schedule: '0 * * * *' })],
        observability: { enabled: true },
        workersDev: true,
        previewUrls: true,
        // A deploy fails when one of these is missing, so MONITOR_URL, which previews lack, is not listed.
        env: {
            SUPABASE_URL: bindings.secret(),
            SUPABASE_SECRET_KEY: bindings.secret(),
            GMAIL_ADDRESS: bindings.secret(),
            GMAIL_APP_PASSWORD: bindings.secret(),
            TURNSTILE_SECRET_KEY: bindings.secret(),
            PANEL_EMAILS: bindings.secret(),
        },
    },
})
