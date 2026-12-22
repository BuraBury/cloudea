declare namespace NodeJS {
    interface ProcessEnv extends Cloudflare.Env {
        MONITOR_URL?: string
    }
}
