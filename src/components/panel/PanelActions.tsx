import { actionButtonId, type PanelAction } from '../../lib/panelRules.ts'
import { filledButton, secondaryButton } from '../buttonLooks.ts'

const actions: { id: PanelAction; label: string }[] = [
    { id: 'visit', label: 'Dodaj wizytę' },
    { id: 'block', label: 'Zablokuj dni' },
    { id: 'hours', label: 'Zmień godziny' },
]

export default function PanelActions({ onOpen }: { onOpen: (action: PanelAction) => void }) {
    return (
        <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
            {actions.map(({ id, label }) => (
                <button
                    key={id}
                    type="button"
                    id={actionButtonId(id)}
                    onClick={() => onOpen(id)}
                    className={`${id === 'visit' ? filledButton : secondaryButton} px-2! first:max-sm:col-span-2`}
                >
                    {label}
                </button>
            ))}
        </div>
    )
}
