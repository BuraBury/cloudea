import type { AddressInfo, Socket } from 'node:net'
import PostalMime, { type Email } from 'postal-mime'
import { SMTPServer } from 'smtp-server'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, onTestFinished, vi } from 'vitest'
import { siteName } from '../data/links'
import { sendEmail } from './email.server'

const mailServer = vi.hoisted(() => ({ host: '127.0.0.1', port: 0 }))

vi.mock('cloudflare:sockets', async () => {
    const { connect } = await import('node:net')
    const { once } = await import('node:events')
    const { Duplex } = await import('node:stream')
    return {
        connect: () => {
            const socket = connect(mailServer.port, mailServer.host)
            return {
                ...Duplex.toWeb(socket),
                opened: once(socket, 'connect'),
                close: async () => void socket.destroy(),
            }
        },
    }
})

const sender = 'sender@example.com'
const appPassword = 'abcdefghijklmnop'
const client = 'client@example.com'
const refusedClient = 'refused@example.com'
const refusedText = 'refused'
const lostText = 'lost'

let delivered: { recipients: string[]; email: Email }[]

const server = new SMTPServer({
    disabledCommands: ['STARTTLS'],
    allowInsecureAuth: true,
    logger: false,
    onAuth: ({ username, password }, _, callback) =>
        username === sender && password === appPassword
            ? callback(null, { user: username })
            : callback(
                  Object.assign(new Error('Username and Password not accepted'), {
                      responseCode: 535,
                  }),
              ),
    onRcptTo: ({ address }, _, callback) =>
        callback(address === refusedClient ? new Error(`No such user: ${address}`) : null),
    onData: async (stream, { envelope }, callback) => {
        const email = await PostalMime.parse(Buffer.concat(await stream.toArray()))
        if (email.text?.trim() === refusedText) return callback(new Error('Message refused'))
        delivered.push({ recipients: envelope.rcptTo.map(({ address }) => address), email })
        if (email.text?.trim() !== lostText) return callback()
        for (const { _socket: socket } of server.connections as Set<{ _socket: Socket }>) {
            socket.destroy()
        }
    },
})

beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, mailServer.host, resolve))
    mailServer.port = (server.server.address() as AddressInfo).port
})

afterAll(() => server.close())

beforeEach(() => {
    delivered = []
    vi.stubEnv('GMAIL_ADDRESS', sender)
    vi.stubEnv('GMAIL_APP_PASSWORD', appPassword)
    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
})

const sendToClient = () =>
    sendEmail({
        to: [client],
        subject: 'Wizyta potwierdzona – Termin bestätigt: Größe, Grüße, żółć',
        text: 'Dzień dobry, zażółć gęślą jaźń.\nGuten Tag, Äpfel, Öl, Übermaß.',
        html: '<p style="color: #352820">Zażółć gęślą jaźń, Übermaß</p>',
    })

const errorLog = () => vi.mocked(console.error).mock.calls.flat().join('\n')

it('sends Polish and German text to the client from the Gmail account', async () => {
    expect(await sendToClient()).toBe('sent')

    expect(delivered).toHaveLength(1)
    const [{ recipients, email }] = delivered
    expect(recipients).toEqual([client])
    expect(email.to).toEqual([{ name: '', address: client }])
    expect(email.from).toEqual({ name: siteName, address: sender })
    expect(email.subject).toBe('Wizyta potwierdzona – Termin bestätigt: Größe, Grüße, żółć')
    expect(email.text?.trim()).toBe(
        'Dzień dobry, zażółć gęślą jaźń.\nGuten Tag, Äpfel, Öl, Übermaß.',
    )
    expect(email.html?.trim()).toBe('<p style="color: #352820">Zażółć gęślą jaźń, Übermaß</p>')
})

it('logs a clear error without the password when the app password is wrong', async () => {
    const wrongPassword = 'wrongwrongwrongx'
    vi.stubEnv('GMAIL_APP_PASSWORD', wrongPassword)

    expect(await sendToClient()).toBe('failed')

    expect(delivered).toEqual([])
    expect(errorLog()).toContain('Username and Password not accepted')
    expect(errorLog()).not.toContain(wrongPassword)
    expect(errorLog()).not.toContain(btoa(`\0${sender}\0${wrongPassword}`))
})

it('logs why a recipient was refused without the address', async () => {
    expect(await sendEmail({ to: [refusedClient], subject: 'Termin', text: 'Treść' })).toBe(
        'failed',
    )

    expect(delivered).toEqual([])
    expect(errorLog()).toContain('No such user')
    expect(errorLog()).not.toContain(refusedClient)
})

it.each([
    ['subject', { subject: 'Termin\r\nBcc: list@example.com' }],
    ['recipient address', { to: ['client@example.com>\r\nRCPT TO:<list@example.com'] }],
])('refuses a line break in the %s, which could add headers or recipients', async (_, change) => {
    expect(await sendEmail({ to: [client], subject: 'Termin', text: 'Treść', ...change })).toBe(
        'failed',
    )

    expect(delivered).toEqual([])
    expect(errorLog()).toContain('line break')
})

it('knows a refused email from one whose answer was lost', async () => {
    const send = (text: string) => sendEmail({ to: [client], subject: 'Termin', text })

    expect(await send(refusedText)).toBe('failed')
    expect(delivered).toHaveLength(0)
    expect(await send(lostText)).toBe('unknown')
    expect(delivered).toHaveLength(1)
})

it('logs a clear error when the mail server cannot be reached', async () => {
    const { port } = mailServer
    mailServer.port = 1
    onTestFinished(() => {
        mailServer.port = port
    })

    expect(await sendToClient()).toBe('failed')

    expect(errorLog()).toContain('ECONNREFUSED')
    expect(errorLog()).not.toContain(appPassword)
})
