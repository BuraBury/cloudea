import type { KnownClient } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import ClientSummary from './ClientSummary.tsx'

type Props = { clients: KnownClient[]; onChoose: (client: KnownClient) => void }

export default function ClientChoices({ clients, onChoose }: Props) {
    return (
        <ul className="mt-3 grid gap-2">
            {clients.map((client) => (
                <li key={client.id}>
                    <Button variant="secondary" onClick={() => onChoose(client)} className="w-full">
                        <span className="w-full text-left wrap-anywhere">
                            <ClientSummary client={client} />
                        </span>
                    </Button>
                </li>
            ))}
        </ul>
    )
}
