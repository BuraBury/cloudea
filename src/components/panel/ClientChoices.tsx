import type { KnownClient } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'

type Props = { clients: KnownClient[]; onChoose: (client: KnownClient) => void }

export default function ClientChoices({ clients, onChoose }: Props) {
    return (
        <ul className="mt-3 grid gap-2">
            {clients.map((client) => (
                <li key={client.id}>
                    <Button variant="secondary" onClick={() => onChoose(client)} className="w-full">
                        <span className="w-full text-left wrap-anywhere">
                            <span className="block font-medium">{client.name}</span>
                            {[client.phone, client.email].filter(Boolean).join(', ')}
                        </span>
                    </Button>
                </li>
            ))}
        </ul>
    )
}
