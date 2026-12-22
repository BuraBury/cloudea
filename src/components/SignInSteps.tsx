import { useRef, useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useBookingLinks } from '../hooks/useBookingLinks.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { useSending } from '../hooks/useSending.ts'
import { requestCode, signIn } from '../lib/signIn.ts'
import { codeLength, digitsOf, isEmail, type SignInProblem } from '../lib/signInRules.ts'
import Button from './Button.tsx'
import ExternalLink from './ExternalLink.tsx'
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

function ProblemText({ problem }: { problem: Problem }) {
    const { t } = useTranslation()
    const { whatsapp } = useBookingLinks()

    return (
        <>
            {t(`signIn.problem.${problem}`, { digits: codeLength })}
            {problem === 'notVerified' && (
                <>
                    {' '}
                    <ExternalLink href={whatsapp} className="underline underline-offset-4">
                        {t('booking.whatsapp')}
                    </ExternalLink>
                </>
            )}
        </>
    )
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
    const language = useLanguage()
    const checkBox = useRef<HTMLDivElement>(null)
    const input = useRef<HTMLInputElement>(null)
    const [problem, setProblem] = useState<Problem>()
    const { isSending, sending } = useSending()

    const refuse = (found: Problem) => {
        setProblem(found)
        input.current?.focus()
    }
    const submit = async (event: SubmitEvent) => {
        event.preventDefault()
        if (isSending) return
        if (!isEmail(email.trim())) return refuse('invalidEmail')

        setProblem(undefined)
        const { problem: found } = await sending(
            requestCode(email.trim(), checkBox.current!, language),
        )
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
                readOnly={isSending}
                value={email}
                onChange={(event) => {
                    onEmailChange(event.target.value)
                    setProblem(undefined)
                }}
                message={problem && <ProblemText problem={problem} />}
                isInvalid={inputProblems.includes(problem)}
            />
            <div>
                <div ref={checkBox} />
                <Button type="submit" variant="primary" aria-disabled={isSending}>
                    {t(isSending ? 'signIn.sending' : 'signIn.sendCode')}
                </Button>
            </div>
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
    const language = useLanguage()
    const checkBox = useRef<HTMLDivElement>(null)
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
        setProblem(undefined)
        const { problem: found } = await requestCode(email, checkBox.current!, language)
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
                message={problem && <ProblemText problem={problem} />}
                isInvalid={inputProblems.includes(problem)}
            />
            <div>
                <div ref={checkBox} />
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <Button type="submit" variant="primary" aria-disabled={Boolean(busyWith)}>
                        {busyWith === 'code' ? t('signIn.checkingCode') : confirm}
                    </Button>
                    <Button variant="text" aria-disabled={Boolean(busyWith)} onClick={resend}>
                        {t(busyWith === 'resending' ? 'signIn.sending' : 'signIn.resend')}
                    </Button>
                    <Button variant="text" onClick={onChangeEmail}>
                        {t('signIn.changeEmail')}
                    </Button>
                </div>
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

export default function SignInSteps({
    texts,
    initialEmail = '',
    startsFocused,
    onSignedIn,
}: StepsProps) {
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
