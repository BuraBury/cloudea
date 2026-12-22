import { LogLevel, WorkerMailer } from 'worker-mailer'
import { siteName } from '../data/links'

export type Email = {
    to: string[]
    subject: string
    text: string
    html?: string
}

const timeoutMs = 10_000

const hasLineBreak = (value: string) => /[\r\n]/.test(value)

const withoutAddresses = (text: string) => text.replace(/[^\s<>]+@[^\s<>]+/g, '[address]')

export const sendEmail = async ({ to, subject, text, html }: Email) => {
    const { GMAIL_ADDRESS: address, GMAIL_APP_PASSWORD: password } = process.env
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
        await mailer.send({ from: { name: siteName, email: address }, to, subject, text, html })
        return true
    } catch (error) {
        console.error(`The email could not be sent: ${withoutAddresses(String(error))}`)
        return false
    } finally {
        await mailer?.close()
    }
}
