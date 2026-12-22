import { useState } from 'react'
import { useSalonTimeFormat } from '../../hooks/useDateFormat.ts'
import { useDuration } from '../../hooks/useDuration.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { sendAnswer } from '../../lib/panel.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from '../../lib/panelRules.ts'
import { textButton, wideButton } from '../buttonLooks.ts'
import ChevronIcon from '../icons/ChevronIcon.tsx'
import MessageForm from './MessageForm.tsx'
import PanelVisitRows from './PanelVisitRows.tsx'
import VisitLengthInput from './VisitLengthInput.tsx'

const hourMinutes = 60

function TimeLeft({ until, now }: { until: string; now: number }) {
    const left = Date.parse(until) - now
    const minutes = Math.floor(left / 60_000)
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
    const [isSending, setIsSending] = useState(false)
    const [refusal, setRefusal] = useState<string>()
    const formatHour = useSalonTimeFormat({ hour: 'numeric', minute: '2-digit' })
    const requested = useVisitPeriod(request)
    const chosen = useVisitPeriod({ ...request, minutes })

    const refusalFor = (takenFrom?: string | null) =>
        takenFrom
            ? `Od ${formatHour(Date.parse(takenFrom))} termin jest już zajęty. Skróć wizytę.`
            : 'Termin był przed chwilą zajęty. Spróbuj ponownie.'

    const send = async (answer: RequestAnswer) => {
        if (isSending) return
        setIsSending(true)
        const { problem, takenFrom } = await sendAnswer(answer)
        setIsSending(false)
        if (problem === 'timeTaken') setRefusal(refusalFor(takenFrom))
        onAnswered(answer, problem)
    }

    return (
        <details className="group border-b border-brown/30">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 leading-snug [&::-webkit-details-marker]:hidden">
                <span>
                    <span className="block font-medium wrap-anywhere">{request.name}</span>
                    <span className="block">
                        {requested.day}, {requested.hours}
                    </span>
                    <span className="block text-red">
                        <TimeLeft until={request.expiresAt!} now={now} />
                    </span>
                </span>
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="grid gap-6 pt-2 pb-6">
                <PanelVisitRows visit={request} />
                {isDeclining ? (
                    <MessageForm
                        submitLabel="Odrzuć prośbę"
                        backLabel="Anuluj"
                        isSending={isSending}
                        onSubmit={(message) =>
                            void send({ id: request.id, answer: 'decline', message })
                        }
                        onBack={() => setIsDeclining(false)}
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
                        <button
                            type="button"
                            data-tour="confirm"
                            disabled={isSending}
                            onClick={() =>
                                void send({ id: request.id, answer: 'confirm', minutes })
                            }
                            className={wideButton}
                        >
                            {isSending ? 'Zapisuję…' : 'Potwierdź wizytę'}
                        </button>
                        <button
                            type="button"
                            data-tour="decline"
                            autoFocus={isDeclining === false}
                            onClick={() => setIsDeclining(true)}
                            className={`${textButton} justify-self-center`}
                        >
                            Odrzuć
                        </button>
                    </div>
                )}
            </div>
        </details>
    )
}
