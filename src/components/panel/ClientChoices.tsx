import type { KnownClient } from '../../lib/panelRules.ts'
import { secondaryButton } from '../buttonLooks.ts'

type Props = { clients: KnownClient[]; onChoose: (client: KnownClient) => void }

export default function ClientChoices({ clients, onChoose }: Props) {
    return (
        <ul className="mt-3 grid gap-2">
            {clients.map((client) => (
                <li key={client.id}>
                    <button
                        type="button"
                        onClick={() => onChoose(client)}
                        className={`${secondaryButton} w-full py-2 text-left wrap-anywhere`}
                    >
                        <span className="block font-medium">{client.name}</span>
                        {[client.phone, client.email].filter(Boolean).join(', ')}
                    </button>
                </li>
            ))}
        </ul>
    )
}
