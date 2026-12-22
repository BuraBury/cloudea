import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Session } from '../hooks/useSession.ts'
import Button from './Button.tsx'
import SignInSteps, { type SignInTexts } from './SignInSteps.tsx'

function ConfirmedEmail({ email, onChange }: { email: string; onChange: () => void }) {
    const { t } = useTranslation()

    return (
        <div className="mb-5">
            <p>{t('signIn.email')}</p>
            <div className="flex flex-wrap items-center gap-x-4">
                <p className="min-w-0 font-medium wrap-anywhere">{email}</p>
                <Button variant="text" onClick={onChange} aria-label={t('signIn.changeEmail')}>
                    {t('signIn.change')}
                </Button>
            </div>
        </div>
    )
}

type Props = { session: Session; texts: SignInTexts; children?: ReactNode }

export default function SignIn({ session, texts, children }: Props) {
    const { t } = useTranslation()
    const section = useRef<HTMLElement>(null)
    const [wantsOtherEmail, setWantsOtherEmail] = useState(false)
    const { status, email, after } = session
    const isChangingEmail = status === 'signedIn' && wantsOtherEmail

    const begin = (signedInEmail: string) => {
        session.begin(signedInEmail)
        setWantsOtherEmail(false)
        section.current?.focus()
    }
    const keepEmail = () => {
        setWantsOtherEmail(false)
        section.current?.focus()
    }
    const retry = () => {
        session.check()
        section.current?.focus()
    }

    return (
        <section
            ref={section}
            tabIndex={-1}
            aria-label={texts.heading}
            className="max-w-md min-w-0 outline-hidden"
        >
            <h2 className="spaced mb-4">{texts.heading}</h2>
            <p
                aria-live="polite"
                className={status === 'signedIn' ? 'sr-only' : 'leading-snug wrap-anywhere'}
            >
                {status === 'signedIn' && `${texts.confirmed} ${email}`}
                {(status === 'loading' || status === 'failed') && t(`signIn.${status}`)}
                {after === 'expiry' && texts.expired}
            </p>
            {status === 'failed' && (
                <Button variant="text" onClick={retry}>
                    {t('signIn.retry')}
                </Button>
            )}
            {(status === 'signedOut' || isChangingEmail) && (
                <SignInSteps
                    texts={texts}
                    initialEmail={email}
                    startsFocused={Boolean(after) || isChangingEmail}
                    onSignedIn={begin}
                />
            )}
            {isChangingEmail && (
                <Button variant="text" onClick={keepEmail} className="mt-2">
                    {t('signIn.cancel')}
                </Button>
            )}
            {status === 'signedIn' && children && !isChangingEmail && (
                <>
                    <ConfirmedEmail email={email} onChange={() => setWantsOtherEmail(true)} />
                    {children}
                </>
            )}
        </section>
    )
}
