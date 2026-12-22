import { useEffect, useState } from 'react'
import { fetchSession, type SessionState } from '../lib/signIn.ts'

export function useSession() {
    const [state, setState] = useState<SessionState>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        void fetchSession(controller.signal).then((answer) => {
            if (!controller.signal.aborted) setState(answer)
        })
        return () => controller.abort()
    }, [attempt])

    return {
        ...state,
        check: () => {
            setState({ status: 'loading' })
            setAttempt(attempt + 1)
        },
        begin: (email: string) => setState({ status: 'signedIn', email, after: 'signingIn' }),
        end: () => setState({ status: 'signedOut', after: 'signingOut' }),
        expire: () => setState({ status: 'signedOut', after: 'expiry' }),
    }
}

export type Session = ReturnType<typeof useSession>
