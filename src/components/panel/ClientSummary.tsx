import type { KnownClient } from '../../lib/panelRules.ts'

export default function ClientSummary({ client }: { client: KnownClient }) {
    return (
        <>
            <span className="block font-medium">{client.name}</span>
            {[client.phone, client.email].filter(Boolean).join(', ')}
        </>
    )
}
