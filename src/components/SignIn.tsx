import { useRef, useState, type ReactNode, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Session } from '../hooks/useSession.ts'
import { requestCode, signIn, signOut } from '../lib/signIn.ts'
import { codeLength, digitsOf, isEmail, type SignInProblem } from '../lib/signInRules.ts'
import { mainButton, textButton } from './buttonLooks.ts'
import TextField from './TextField.tsx'

export type SignInTexts = {
    heading: string
    intro: string
    confirm: string
    confirmed: string
    expired: string
}

type Problem = SignInProblem | 'incompleteCode'

const inputProblems: (Problem | undefined)[] = ['invalidEmail', 'incompleteCode', 'wrongCode']

function useProblemText() {
    const { t } = useTranslation()
    return (problem?: Problem) => problem && t(`signIn.problem.${problem}`, { digits: codeLength })
}

type EmailStepProps = {
    intro: string
    email: string
    autoFocus: boolean
    onEmailChange: (email: string) => void
    onSent: (problem?: SignInProblem) => void
}

function EmailStep({ intro, email, autoFocus, onEmailChange, onSent }: EmailStepProps) {
    const { t } = useTranslation()
    const problemText = useProblemText()
    const input = useRef<HTMLInputElement>(null)
    const [problem, setProblem] = useState<Problem>()
    const [isSending, setIsSending] = useState(false)

    const refuse = (found: Problem) => {
        setProblem(found)
        input.current?.focus()
    }
    const submit = async (event: SubmitEvent) => {
        event.preventDefault()
        if (isSending) return
        if (!isEmail(email.trim())) return refuse('invalidEmail')

        setIsSending(true)
        const { problem: found } = await requestCode(email.trim())
        setIsSending(false)
        // A code sent less than a minute ago still works.
        if (!found || found === 'tooSoon') onSent(found)
        else refuse(found)
    }

    return (
        <form noValidate onSubmit={submit} className="grid gap-5">
            <p className="leading-snug">{intro}</p>
            <TextField
                ref={input}
                label={t('signIn.email')}
                type="email"
                name="email"
                autoComplete="email"
                spellCheck={false}
                required
                autoFocus={autoFocus}
                value={email}
                onChange={(event) => {
                    onEmailChange(event.target.value)
                    setProblem(undefined)
                }}
                message={problemText(problem)}
                isInvalid={inputProblems.includes(problem)}
            />
            <button type="submit" className={`${mainButton} justify-self-start`}>
                {t(isSending ? 'signIn.sending' : 'signIn.sendCode')}
            </button>
        </form>
    )
}

type CodeStepProps = {
    confirm: string
    email: string
    firstProblem?: SignInProblem
    onChangeEmail: () => void
    onSignedIn: (email: string) => void
}

function CodeStep({ confirm, email, firstProblem, onChangeEmail, onSignedIn }: CodeStepProps) {
    const { t } = useTranslation()
    const problemText = useProblemText()
    const input = useRef<HTMLInputElement>(null)
    const [code, setCode] = useState('')
    const [problem, setProblem] = useState<Problem | undefined>(firstProblem)
    const [isResent, setIsResent] = useState(false)
    const [busyWith, setBusyWith] = useState<'code' | 'resending'>()

    const showAnswer = (found?: Problem) => {
        setProblem(found)
        setBusyWith(undefined)
        input.current?.focus()
    }
    const submit = async (event: SubmitEvent) => {
        event.preventDefault()
        if (busyWith) return
        if (code.length !== codeLength) return showAnswer('incompleteCode')

        setBusyWith('code')
        const answer = await signIn(email, code)
        if (answer.email) onSignedIn(answer.email)
        else showAnswer(answer.problem ?? 'unavailable')
    }
    const resend = async () => {
        if (busyWith) return
        setBusyWith('resending')
        setIsResent(false)
        const { problem: found } = await requestCode(email)
        if (!found) {
            setIsResent(true)
            setCode('')
        }
        showAnswer(found)
    }

    return (
        <form noValidate onSubmit={submit} className="grid gap-5">
            <p aria-live="polite" className="leading-snug wrap-anywhere">
                {t(isResent ? 'signIn.resent' : 'signIn.sent', { email })}
            </p>
            <TextField
                ref={input}
                label={t('signIn.code')}
                type="text"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                autoFocus
                value={code}
                onChange={(event) => {
                    setCode(digitsOf(event.target.value))
                    setProblem(undefined)
                }}
                message={problemText(problem)}
                isInvalid={inputProblems.includes(problem)}
            />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <button type="submit" className={mainButton}>
                    {busyWith === 'code' ? t('signIn.checkingCode') : confirm}
                </button>
                <button type="button" onClick={resend} className={textButton}>
                    {t(busyWith === 'resending' ? 'signIn.sending' : 'signIn.resend')}
                </button>
                <button type="button" onClick={onChangeEmail} className={textButton}>
                    {t('signIn.changeEmail')}
                </button>
            </div>
        </form>
    )
}

type StepsProps = {
    texts: SignInTexts
    initialEmail?: string
    startsFocused: boolean
    onSignedIn: (email: string) => void
}

function SignInSteps({ texts, initialEmail = '', startsFocused, onSignedIn }: StepsProps) {
    const [email, setEmail] = useState(initialEmail)
    const [step, setStep] = useState<'start' | 'code' | 'changeEmail'>('start')
    const [firstProblem, setFirstProblem] = useState<SignInProblem>()

    if (step === 'code') {
        return (
            <CodeStep
                confirm={texts.confirm}
                email={email.trim()}
                firstProblem={firstProblem}
                onChangeEmail={() => setStep('changeEmail')}
                onSignedIn={onSignedIn}
            />
        )
    }
    return (
        <EmailStep
            intro={texts.intro}
            email={email}
            autoFocus={startsFocused || step === 'changeEmail'}
            onEmailChange={setEmail}
            onSent={(problem) => {
                setFirstProblem(problem)
                setStep('code')
            }}
        />
    )
}

function ConfirmedEmail({ email, onChange }: { email: string; onChange: () => void }) {
    const { t } = useTranslation()

    return (
        <div className="mb-5">
            <p>{t('signIn.email')}</p>
            <div className="flex flex-wrap items-center gap-x-4">
                <p className="min-w-0 font-medium wrap-anywhere">{email}</p>
                <button
                    type="button"
                    onClick={onChange}
                    aria-label={t('signIn.changeEmail')}
                    className={textButton}
                >
                    {t('signIn.change')}
                </button>
            </div>
        </div>
    )
}

type Props = { session: Session; texts: SignInTexts; children?: ReactNode }

export default function SignIn({ session, texts, children }: Props) {
    const { t } = useTranslation()
    const section = useRef<HTMLElement>(null)
    const [hasSignedOut, setHasSignedOut] = useState(false)
    const [signOutFailed, setSignOutFailed] = useState(false)
    const [wantsOtherEmail, setWantsOtherEmail] = useState(false)
    const { status, email, hasExpired = false } = session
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
    const end = async () => {
        const { problem } = await signOut()
        setSignOutFailed(Boolean(problem))
        if (problem) return
        setHasSignedOut(true)
        session.end()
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
                className={
                    status === 'signedIn' && children ? 'sr-only' : 'leading-snug wrap-anywhere'
                }
            >
                {status === 'signedIn' && `${texts.confirmed} ${email}`}
                {(status === 'loading' || status === 'failed') && t(`signIn.${status}`)}
                {hasExpired && texts.expired}
            </p>
            {status === 'failed' && (
                <button type="button" onClick={retry} className={textButton}>
                    {t('signIn.retry')}
                </button>
            )}
            {status === 'signedIn' && !children && (
                <button type="button" onClick={end} className={textButton}>
                    {t('signIn.signOut')}
                </button>
            )}
            <p aria-live="polite" className="leading-snug">
                {signOutFailed && t('signIn.problem.unavailable')}
            </p>
            {(status === 'signedOut' || isChangingEmail) && (
                <SignInSteps
                    texts={texts}
                    initialEmail={email}
                    startsFocused={hasSignedOut || hasExpired || isChangingEmail}
                    onSignedIn={begin}
                />
            )}
            {isChangingEmail && (
                <button type="button" onClick={keepEmail} className={`${textButton} mt-2`}>
                    {t('signIn.cancel')}
                </button>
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
