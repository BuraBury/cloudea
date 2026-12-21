import { defaultStringifySearch } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState } from 'react'
import { freeTimesPath } from '../data/links.ts'
import { estimate, type Selection } from '../lib/bookingRules.ts'
import { visitDays, type VisitDay } from '../lib/calendarRules.ts'

const answerTimeoutMs = 10_000

type Notice = 'lost' | 'taken' | 'missing'
type Status = 'servicesFirst' | 'loading' | 'failed' | 'none' | 'ready' | Notice
type Choice = { day?: number; start?: number }
type Answer = { question: string; days?: VisitDay[] }

async function fetchVisitDays(selection: Selection, signal: AbortSignal) {
    try {
        const response = await fetch(freeTimesPath + defaultStringifySearch(selection), {
            signal: AbortSignal.any([signal, AbortSignal.timeout(answerTimeoutMs)]),
        })
        if (!response.ok) return
        const { starts }: { starts: string[] } = await response.json()
        return visitDays(starts.map((start) => Date.parse(start)))
    } catch {
        return
    }
}

export function useVisitTime(selection: Selection) {
    const minutes = estimate(selection)?.minutes
    const [attempt, setAttempt] = useState(0)
    const [answer, setAnswer] = useState<Answer>()
    const [choice, setChoice] = useState<Choice>({})
    const [notice, setNotice] = useState<Notice>()
    const question = minutes && `${minutes}/${attempt}`

    const ask = useEffectEvent((signal: AbortSignal) => fetchVisitDays(selection, signal))
    const receive = useEffectEvent((received: Answer) => {
        setAnswer(received)
        if (!received.days) return
        const chosenDay = received.days.find(({ day }) => day === choice.day) ?? received.days[0]
        const start = chosenDay?.starts.find((free) => free === choice.start)
        if (start === choice.start) setNotice(undefined)
        else if (notice !== 'taken') setNotice('lost')
        setChoice({ day: chosenDay?.day, start })
    })

    useEffect(() => {
        if (!question) return
        const controller = new AbortController()
        void ask(controller.signal).then((days) => {
            if (!controller.signal.aborted) receive({ question, days })
        })
        return () => controller.abort()
    }, [question])

    const choose = (chosen: Choice) => {
        setChoice(chosen)
        setNotice(undefined)
    }

    const retry = () => setAttempt(attempt + 1)

    const findStatus = (): Status => {
        if (!question) return 'servicesFirst'
        if (answer?.question !== question) return 'loading'
        if (!answer.days) return 'failed'
        if (answer.days.length === 0) return 'none'
        return notice ?? 'ready'
    }
    const status = findStatus()

    return {
        status,
        days: answer?.days ?? [],
        chosenDay: answer?.days?.find(({ day }) => day === choice.day),
        start: status === 'failed' ? undefined : choice.start,
        pickDay: (day: number) => choose({ day }),
        pickStart: (start: number) => choose({ ...choice, start }),
        retry,
        askForStart: () => setNotice('missing'),
        refuseStart: () => {
            setNotice('taken')
            retry()
        },
        reset: () => {
            choose({})
            setAnswer(undefined)
        },
    }
}

export type VisitTime = ReturnType<typeof useVisitTime>
