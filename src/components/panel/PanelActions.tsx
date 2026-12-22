import { actionButtonId, type PanelAction } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'

const actions: { id: PanelAction; label: string }[] = [
    { id: 'visit', label: 'Dodaj wizytę' },
    { id: 'block', label: 'Zablokuj dni' },
    { id: 'hours', label: 'Zmień godziny' },
]

export default function PanelActions({ onOpen }: { onOpen: (action: PanelAction) => void }) {
    return (
        <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
            {actions.map(({ id, label }) => (
                <Button
                    key={id}
                    variant={id === 'visit' ? 'primary' : 'secondary'}
                    id={actionButtonId(id)}
                    onClick={() => onOpen(id)}
                    className="first:max-sm:col-span-2"
                >
                    {label}
                </Button>
            ))}
        </div>
    )
}
