import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import type { PanelBlock } from '../../lib/panelCalendar.ts'
import Button from '../Button.tsx'
import Disclosure from '../Disclosure.tsx'

type BlockProps = { block: PanelBlock; onChange: () => void; onRemove: () => void }

export const BlockActions = ({ onChange, onRemove }: Omit<BlockProps, 'block'>) => (
    <div className="flex flex-wrap gap-x-8">
        <Button variant="text" onClick={onChange}>
            Zmień blokadę
        </Button>
        <Button variant="text" onClick={onRemove}>
            Usuń blokadę
        </Button>
    </div>
)

export default function CalendarBlock({ block, ...actions }: BlockProps) {
    const { hours } = useVisitPeriod(block)

    return (
        <Disclosure
            summary={
                <span>
                    {hours} zablokowane
                    {block.note && <span className="block wrap-anywhere">{block.note}</span>}
                </span>
            }
        >
            <div className="pb-4">
                <BlockActions {...actions} />
            </div>
        </Disclosure>
    )
}
