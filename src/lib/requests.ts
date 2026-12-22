const answerTimeoutMs = 20_000

export async function postJson<Answer extends object>(
    path: string,
    body?: object,
): Promise<Answer | { problem: 'unavailable' }> {
    try {
        const response = await fetch(path, {
            method: 'POST',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(answerTimeoutMs),
        })
        return response.status === 204 ? ({} as Answer) : await response.json()
    } catch {
        return { problem: 'unavailable' }
    }
}

export const get = (path: string, signal: AbortSignal) =>
    fetch(path, { signal: AbortSignal.any([signal, AbortSignal.timeout(answerTimeoutMs)]) })
