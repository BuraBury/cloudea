import { createServer, type RequestListener } from 'node:http'
import type { AddressInfo } from 'node:net'
import { onTestFinished, vi } from 'vitest'

export async function startServer(answer: RequestListener) {
    const server = createServer(answer)
    await new Promise<void>((resolve) => server.listen(0, resolve))
    onTestFinished(() => {
        server.closeAllConnections()
        server.close()
    })
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

export function shortenTimeouts() {
    const timeout = AbortSignal.timeout.bind(AbortSignal)
    vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => timeout(ms / 10))
}

export async function silenceSupabase() {
    shortenTimeouts()
    vi.stubEnv('SUPABASE_URL', await startServer(() => {}))
}

export async function startMonitor() {
    const heard: string[] = []
    const url = await startServer((request, response) => {
        heard.push(request.url!)
        response.end()
    })
    vi.stubEnv('MONITOR_URL', `${url}/check`)
    onTestFinished(() => void vi.stubEnv('MONITOR_URL', undefined))
    return heard
}
