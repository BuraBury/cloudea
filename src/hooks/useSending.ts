import { useState } from 'react'

export function useSending() {
    const [isSending, setIsSending] = useState(false)

    const sending = <Answer>(request: Promise<Answer>) => {
        setIsSending(true)
        return request.finally(() => setIsSending(false))
    }

    return { isSending, sending }
}
