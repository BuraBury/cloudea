import { LogLevel, WorkerMailer } from 'worker-mailer'
import { siteName } from '../data/links'

export type Email = {
    to: string[]
    subject: string
    text: string
    html?: string
}

// Unknown means that the email was handed over but the answer never came.
export type Delivery = 'sent' | 'failed' | 'unknown'

const timeoutMs = 10_000

const hasLineBreak = (value: string) => /[\r\n]/.test(value)

const withoutAddresses = (text: string) => text.replace(/[^\s<>]+@[^\s<>]+/g, '[address]')

const isRefusal = (error: unknown) => String(error).includes('Failed send email body')

export const sendEmail = async ({ to, subject, text, html }: Email): Promise<Delivery> => {
    const { GMAIL_ADDRESS: address, GMAIL_APP_PASSWORD: password } = process.env
    // worker-mailer fills these in at the moment it hands over the email.
    const headers: Record<string, string> = {}
    let mailer: WorkerMailer | undefined
    try {
        if (!address || !password) {
            throw new Error('GMAIL_ADDRESS or GMAIL_APP_PASSWORD is not set')
        }
        if (to.length === 0) throw new Error('There is no recipient')
        if ([...to, subject].some(hasLineBreak)) {
            throw new Error('The recipient or subject contains a line break')
        }
        mailer = await WorkerMailer.connect({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            credentials: { username: address, password },
            authType: 'plain',
            socketTimeoutMs: timeoutMs,
            responseTimeoutMs: timeoutMs,
            logLevel: LogLevel.NONE,
        })
        const from = { name: siteName, email: address }
        await mailer.send({ from, to, subject, text, html, headers })
        return 'sent'
    } catch (error) {
        console.error(`The email could not be sent: ${withoutAddresses(String(error))}`)
        return 'Message-ID' in headers && !isRefusal(error) ? 'unknown' : 'failed'
    } finally {
        await mailer?.close()
    }
}
