import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { headerHeight } from '../../hooks/useHeaderLook.ts'
import type { Session } from '../../hooks/useSession.ts'
import { signOut } from '../../lib/signIn.ts'
import Emblem from '../Emblem.tsx'
import Logo from '../Logo.tsx'
import PanelMenu, { type PanelLinks } from './PanelMenu.tsx'

type Props = { session: Session; signedInAs: string; links?: PanelLinks; isInert?: boolean }

export default function PanelHeader({ session, signedInAs, links, isInert }: Props) {
    const { t } = useTranslation()
    const [signOutFailed, setSignOutFailed] = useState(false)

    const leave = async () => {
        const { problem } = await signOut()
        setSignOutFailed(Boolean(problem))
        if (!problem) session.end()
    }

    return (
        <header inert={isInert} className="glass sticky top-0 z-30 px-gutter leading-snug">
            <div style={{ height: headerHeight }} className="flex items-center gap-4">
                <a href="/" aria-label={t('brand.short')} className="mr-auto shrink-0">
                    <Logo className="h-auto w-45 max-sm:hidden" />
                    <Emblem className="h-13 w-auto sm:hidden" />
                </a>
                {session.status === 'signedIn' && (
                    <PanelMenu
                        email={session.email}
                        signedInAs={signedInAs}
                        links={links}
                        onSignOut={() => void leave()}
                    />
                )}
            </div>
            <p aria-live="polite" className="text-red not-empty:pb-4">
                {signOutFailed && t('signIn.problem.unavailable')}
            </p>
        </header>
    )
}
