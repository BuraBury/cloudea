import { useState } from 'react'
import { useNow } from '../../hooks/useNow.ts'
import { useSending } from '../../hooks/useSending.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import type { PanelVisit } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import Disclosure from '../Disclosure.tsx'
import CheckIcon from '../icons/CheckIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import WarningIcon from '../icons/WarningIcon.tsx'
import MessageForm from './MessageForm.tsx'
import { callTheClient } from './panelTexts.ts'
import PanelVisitRows from './PanelVisitRows.tsx'

function WaitingVisit({ visit }: { visit: PanelVisit }) {
    const { hours } = useVisitPeriod(visit)

    return (
        <p className="py-3 leading-snug">
            {hours} <span className="wrap-anywhere">{visit.name}</span>
            <QuestionIcon className="ml-2 inline align-text-bottom text-red" />
            <span className="block text-red">czeka na odpowiedź</span>
        </p>
    )
}

type VisitProps = {
    visit: PanelVisit
    onMove: () => void
    onCancel: (message: string) => Promise<void>
}

function VisitActions({ visit, onMove, onCancel }: VisitProps) {
    const [isCancelling, setIsCancelling] = useState<boolean>()
    const { isSending, sending } = useSending()

    if (isCancelling) {
        return (
            <MessageForm
                question={
                    <p className="leading-snug">
                        <span className="block font-medium">Na pewno odwołać tę wizytę?</span>
                        {visit.email ? 'Klientka dostanie e-mail.' : callTheClient}
                    </p>
                }
                canWrite={visit.email !== null}
                submitLabel="Tak, odwołaj wizytę"
                cancelLabel="Nie, zostaw"
                isSending={isSending}
                onSubmit={(message) => void sending(onCancel(message))}
                onCancel={() => setIsCancelling(false)}
            />
        )
    }
    return (
        <div data-tour="visit-actions" className="flex flex-wrap gap-x-8">
            <Button variant="text" onClick={onMove}>
                Przenieś wizytę
            </Button>
            <Button
                variant="text"
                autoFocus={isCancelling === false}
                onClick={() => setIsCancelling(true)}
            >
                Odwołaj wizytę
            </Button>
        </div>
    )
}

function ConfirmedVisit(props: VisitProps) {
    const { visit } = props
    const isUpcoming = Date.parse(visit.start) > useNow()
    const { hours } = useVisitPeriod(visit)
    const StatusIcon = visit.inBooksy ? CheckIcon : WarningIcon

    return (
        <Disclosure
            summary={
                <span>
                    {hours} <span className="font-medium wrap-anywhere">{visit.name}</span>
                    <StatusIcon
                        className={`ml-2 inline align-text-bottom ${visit.inBooksy ? 'text-green' : 'text-yellow'}`}
                    />
                    <span className="sr-only">, potwierdzona</span>
                    {!visit.inBooksy && <span className="block">zablokuj ten czas w Booksy</span>}
                </span>
            }
        >
            <div className="grid gap-4 pt-1 pb-5">
                <PanelVisitRows visit={visit} />
                {isUpcoming && <VisitActions {...props} />}
            </div>
        </Disclosure>
    )
}

export default function CalendarVisit(props: VisitProps) {
    const { visit } = props
    return visit.status === 'confirmed' ? (
        <ConfirmedVisit {...props} />
    ) : (
        <WaitingVisit visit={visit} />
    )
}
