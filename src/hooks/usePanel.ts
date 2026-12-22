import { useEffect, useEffectEvent, useState } from 'react'
import { fetchPanel, type PanelAccess, type PanelContent } from '../lib/panel.ts'
import type { PanelCalendar } from '../lib/panelCalendar.ts'
import { withAnswer, type PanelAnswer } from '../lib/panelRules.ts'
import type { Session } from './useSession.ts'

type Loaded = { email: string; access: PanelAccess; calendar?: PanelCalendar }

export function usePanel({ email, expire }: Session) {
    const [loaded, setLoaded] = useState<Loaded>()
    const [attempt, setAttempt] = useState(0)
    const current = loaded?.email === email ? loaded : undefined
    const reload = () => setAttempt((last) => last + 1)
    const showAnswer = (answer: PanelAnswer) =>
        setLoaded(
            (last) =>
                last?.calendar && {
                    ...last,
                    calendar: {
                        ...last.calendar,
                        visits: withAnswer(last.calendar.visits, answer),
                    },
                },
        )

    const receive = useEffectEvent((signedInEmail: string, content: PanelContent) => {
        const { access, calendar } = content
        if (access === 'signedOut') return expire()
        const lastCalendar = access === 'failed' ? current?.calendar : undefined
        setLoaded({ email: signedInEmail, access, calendar: calendar ?? lastCalendar })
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
        calendar: current?.calendar,
        reload,
        showAnswer,
    }
}
