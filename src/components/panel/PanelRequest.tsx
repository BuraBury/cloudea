import { useState } from 'react'
import { useSalonTimeFormat } from '../../hooks/useDateFormat.ts'
import { useDuration } from '../../hooks/useDuration.ts'
import { useSending } from '../../hooks/useSending.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { minuteMs } from '../../lib/calendarRules.ts'
import { hourAndMinute } from '../../lib/formats.ts'
import { sendAnswer } from '../../lib/panel.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import Disclosure from '../Disclosure.tsx'
import MessageForm from './MessageForm.tsx'
import PanelVisitRows from './PanelVisitRows.tsx'
import VisitLengthInput from './VisitLengthInput.tsx'

const hourMinutes = 60

function TimeLeft({ until, now }: { until: string; now: number }) {
    const left = Date.parse(until) - now
    const minutes = Math.floor(left / minuteMs)
    const isLong = minutes >= hourMinutes
    const duration = useDuration(isLong ? minutes - (minutes % hourMinutes) : minutes)

    if (left <= 0) return 'Czas na odpowiedź minął'
    return `Czas na odpowiedź: ${minutes > 0 ? duration : 'mniej niż minuta'}`
}

type Props = {
    request: PanelVisit
    now: number
    onAnswered: (answer: RequestAnswer, problem: AnswerResult['problem']) => void
}

export default function PanelRequest({ request, now, onAnswered }: Props) {
    const [minutes, setMinutes] = useState(request.minutes)
    const [isDeclining, setIsDeclining] = useState<boolean>()
    const { isSending, sending } = useSending()
    const [refusal, setRefusal] = useState<string>()
    const formatHour = useSalonTimeFormat(hourAndMinute)
    const requested = useVisitPeriod(request)
    const chosen = useVisitPeriod({ ...request, minutes })

    const refusalFor = (takenFrom?: string | null) =>
        takenFrom
            ? `Od ${formatHour(Date.parse(takenFrom))} termin jest już zajęty. Skróć wizytę.`
            : 'Termin był przed chwilą zajęty. Spróbuj ponownie.'

    const send = async (answer: RequestAnswer) => {
        if (isSending) return
        const { problem, takenFrom } = await sending(sendAnswer(answer))
        if (problem === 'timeTaken') setRefusal(refusalFor(takenFrom))
        onAnswered(answer, problem)
    }

    return (
        <Disclosure
            className="border-b border-brown/30"
            summary={
                <span>
                    <span className="block font-medium wrap-anywhere">{request.name}</span>
                    <span className="block">
                        {requested.day}, {requested.hours}
                    </span>
                    <span className="block text-red">
                        <TimeLeft until={request.expiresAt!} now={now} />
                    </span>
                </span>
            }
        >
            <div className="grid gap-6 pt-2 pb-6">
                <PanelVisitRows visit={request} />
                {isDeclining ? (
                    <MessageForm
                        submitLabel="Odrzuć prośbę"
                        isSending={isSending}
                        onSubmit={(message) =>
                            void send({ id: request.id, answer: 'decline', message })
                        }
                        onCancel={() => setIsDeclining(false)}
                    />
                ) : (
                    <div className="grid gap-4">
                        <VisitLengthInput
                            minutes={minutes}
                            hours={chosen.hours}
                            onChange={(next) => {
                                setMinutes(next)
                                setRefusal(undefined)
                            }}
                        />
                        <p aria-live="polite" className="leading-snug text-red empty:-mt-4">
                            {refusal}
                        </p>
                        <Button
                            variant="primary"
                            data-tour="confirm"
                            aria-disabled={isSending}
                            onClick={() =>
                                void send({ id: request.id, answer: 'confirm', minutes })
                            }
                        >
                            {isSending ? 'Zapisuję…' : 'Potwierdź wizytę'}
                        </Button>
                        <Button
                            variant="text"
                            data-tour="decline"
                            autoFocus={isDeclining === false}
                            onClick={() => setIsDeclining(true)}
                            className="justify-self-center"
                        >
                            Odrzuć
                        </Button>
                    </div>
                )}
            </div>
        </Disclosure>
    )
}
