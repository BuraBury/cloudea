import { useEffect, useEffectEvent, useState } from 'react'
import { fetchPanel, type PanelAccess, type PanelContent } from '../lib/panel.ts'
import { withAnswer, type PanelVisit, type RequestAnswer } from '../lib/panelRules.ts'
import type { Session } from './useSession.ts'

type Loaded = { email: string; access: PanelAccess; visits?: PanelVisit[] }

export function usePanel({ email, expire }: Session) {
    const [loaded, setLoaded] = useState<Loaded>()
    const [attempt, setAttempt] = useState(0)
    const current = loaded?.email === email ? loaded : undefined
    const reload = () => setAttempt((last) => last + 1)
    const showAnswer = (answer: RequestAnswer) =>
        setLoaded((last) => last?.visits && { ...last, visits: withAnswer(last.visits, answer) })

    const receive = useEffectEvent((signedInEmail: string, content: PanelContent) => {
        const { access, visits } = content
        if (access === 'signedOut') return expire()
        const lastVisits = access === 'failed' ? current?.visits : undefined
        setLoaded({ email: signedInEmail, access, visits: visits ?? lastVisits })
    })

    useEffect(() => {
        if (!email) return
        const controller = new AbortController()
        void fetchPanel(controller.signal).then((content) => {
            if (!controller.signal.aborted) receive(email, content)
        })
        return () => controller.abort()
    }, [email, attempt])

    useEffect(() => {
        const reloadWhenSeen = () => {
            if (document.visibilityState === 'visible') reload()
        }
        document.addEventListener('visibilitychange', reloadWhenSeen)
        return () => document.removeEventListener('visibilitychange', reloadWhenSeen)
    }, [])

    return {
        access: current?.access ?? ('checking' as const),
        visits: current?.visits,
        reload,
        showAnswer,
    }
}
