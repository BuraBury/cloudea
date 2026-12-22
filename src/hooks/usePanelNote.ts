import { useEffect, useRef, useState } from 'react'
import type { Note, NoteKind } from '../components/panel/panelNotes.ts'
import { showAndFocus } from '../lib/focus.ts'
import type { PanelVisit } from '../lib/panelRules.ts'

export function usePanelNote() {
    const area = useRef<HTMLDivElement>(null)
    const [note, setNote] = useState<Note>()

    useEffect(() => {
        if (note) showAndFocus(area.current, 'center')
    }, [note])

    return {
        area,
        note,
        show: (kind: NoteKind, oldVisit?: PanelVisit) => setNote({ kind, oldVisit }),
        clear: () => setNote(undefined),
        focusArea: () => area.current?.focus({ preventScroll: true }),
    }
}
