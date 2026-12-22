import { useEffect, useState } from 'react'
import { findClients } from '../lib/panel.ts'
import { searchableContact, type ClientContact, type KnownClient } from '../lib/panelRules.ts'

const typingPauseMs = 400

export function useKnownClients(contact: ClientContact) {
    const { phone = '', email = '' } = searchableContact(contact) ?? {}
    const search = JSON.stringify([phone, email])
    const [found, setFound] = useState<{ search: string; clients: KnownClient[] }>()
    const isSearched = found?.search === search || (!phone && !email)

    useEffect(() => {
        if (!phone && !email) return
        let isCurrent = true
        const timer = setTimeout(async () => {
            const clients = await findClients({ phone, email })
            if (isCurrent) setFound({ search, clients })
        }, typingPauseMs)
        return () => {
            isCurrent = false
            clearTimeout(timer)
        }
    }, [phone, email, search])

    const findUnseen = async () => {
        if (isSearched) return []
        const clients = await findClients({ phone, email })
        setFound({ search, clients })
        return clients
    }

    return { knownClients: found?.search === search ? found.clients : [], findUnseen }
}
