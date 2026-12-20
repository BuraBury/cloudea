import { LogLevel, WorkerMailer, type User } from 'worker-mailer'
import { siteName } from '../data/links'

type Email = {
    to: string | User
    subject: string
    text: string
}

const timeoutMs = 10_000

const hasLineBreak = (value: string) => /[\r\n]/.test(value)

const headerValues = ({ to, subject }: Email) =>
    typeof to === 'string' ? [to, subject] : [to.name ?? '', to.email, subject]

export const sendEmail = async (email: Email) => {
    const { to, subject, text } = email
    const address = process.env.GMAIL_ADDRESS
    let mailer: WorkerMailer | undefined
    try {
        if (headerValues(email).some(hasLineBreak)) {
            throw new Error('The recipient or subject contains a line break')
        }
        mailer = await WorkerMailer.connect({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            credentials: { username: address, password: process.env.GMAIL_APP_PASSWORD },
            authType: 'plain',
            socketTimeoutMs: timeoutMs,
            responseTimeoutMs: timeoutMs,
            logLevel: LogLevel.NONE,
        })
        await mailer.send({ from: { name: siteName, email: address }, to, subject, text })
        return true
    } catch (error) {
        console.error(`The email could not be sent: ${error}`)
        return false
    } finally {
        await mailer?.close()
    }
}
