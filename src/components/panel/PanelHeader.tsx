import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { headerHeight } from '../../hooks/useHeaderLook.ts'
import type { Session } from '../../hooks/useSession.ts'
import { signOut } from '../../lib/signIn.ts'
import { textButton } from '../buttonLooks.ts'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import Emblem from '../Emblem.tsx'
import Logo from '../Logo.tsx'

type Props = { session: Session; signedInAs: string; onHelp?: () => void }

export default function PanelHeader({ session, signedInAs, onHelp }: Props) {
    const { t } = useTranslation()
    const [signOutFailed, setSignOutFailed] = useState(false)

    const leave = async () => {
        const { problem } = await signOut()
        setSignOutFailed(Boolean(problem))
        if (!problem) session.end()
    }

    return (
        <header className="glass sticky top-0 z-30 px-gutter leading-snug">
            <div style={{ height: headerHeight }} className="flex items-center gap-4">
                <a href="/" aria-label={t('brand.short')} className="mr-auto shrink-0">
                    <Logo className="h-auto w-45 max-sm:hidden" />
                    <Emblem className="h-13 w-auto sm:hidden" />
                </a>
                {session.status === 'signedIn' && (
                    <>
                        <p className="min-w-0 truncate">
                            <span className="sr-only">{signedInAs}</span>{' '}
                            <span>{session.email}</span>
                        </p>
                        {onHelp && (
                            <button
                                type="button"
                                aria-label="Jak działa panel?"
                                title="Jak działa panel?"
                                onClick={onHelp}
                                className="-mx-2 grid size-11 shrink-0 cursor-pointer place-items-center transition-colors duration-300 hover:text-blue"
                            >
                                <QuestionIcon className="size-6" />
                            </button>
                        )}
                        <button type="button" onClick={leave} className={`${textButton} shrink-0`}>
                            Wyloguj się
                        </button>
                    </>
                )}
            </div>
            <p aria-live="polite" className="text-red not-empty:pb-4">
                {signOutFailed && t('signIn.problem.unavailable')}
            </p>
        </header>
    )
}
