import { logError } from './errors.server'

const answerTimeoutMs = 5_000

// The monitor is an outside service that also raises the alarm when it hears nothing.
export async function tellMonitor(isWorking: boolean) {
    const url = process.env.MONITOR_URL
    if (!url) return
    try {
        const response = await fetch(isWorking ? url : `${url}/fail`, {
            method: 'POST',
            signal: AbortSignal.timeout(answerTimeoutMs),
        })
        if (!response.ok) console.error(`The monitor answered with ${response.status}`)
    } catch (error) {
        logError('The monitor could not be reached', error)
    }
}
