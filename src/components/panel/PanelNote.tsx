import type { RefObject } from 'react'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import type { PanelVisit } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import { leadsToBooksy, noteTexts, type Note } from './panelNotes.ts'

function OldTime({ visit }: { visit: PanelVisit }) {
    const { day, hours } = useVisitPeriod(visit)
    return (
        <p className="-mt-2 mb-4 leading-snug font-medium wrap-anywhere">
            {visit.name}, {day}, {hours}
        </p>
    )
}

type Props = {
    area: RefObject<HTMLDivElement | null>
    note?: Note
    onClose: () => void
    onShowBooksy: () => void
}

export default function PanelNote({ area, note, onClose, onShowBooksy }: Props) {
    return (
        <div
            ref={area}
            tabIndex={-1}
            role="group"
            aria-label="Powiadomienia"
            className="outline-hidden not-empty:mb-10"
        >
            {note && (
                <div className="rounded-xs bg-blue p-5">
                    <p className="mb-4 leading-snug">{noteTexts[note.kind]}</p>
                    {note.oldVisit && <OldTime visit={note.oldVisit} />}
                    {leadsToBooksy(note.kind) ? (
                        <Button variant="secondary" onClick={onShowBooksy}>
                            Pokaż listę
                        </Button>
                    ) : (
                        <Button variant="secondary" onClick={onClose}>
                            OK
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}
