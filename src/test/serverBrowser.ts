import { randomUUID } from 'node:crypto'
import handler from '@tanstack/react-start/server-entry'
import { expect } from 'vitest'
import { signInCodePath, signInPath } from '../data/links.ts'
import { query } from './localDatabase.ts'

const mailCatcher = 'http://127.0.0.1:54324/api/v1'
export const site = 'https://cloudea.test'
const testRun = randomUUID().slice(0, 8)
const sameOrigin = { 'Sec-Fetch-Site': 'same-origin' }

export const newAddress = () => `client-${testRun}-${randomUUID().slice(0, 8)}@example.com`

type Mail = { ID: string }

const askMailCatcher = async <T>(path: string): Promise<T> =>
    (await fetch(`${mailCatcher}${path}`)).json()

const searchFor = (address: string) => `/search?query=${encodeURIComponent(`to:"${address}"`)}`

const mailsTo = async (address: string) =>
    (await askMailCatcher<{ messages: Mail[] }>(searchFor(address))).messages

export async function newestMail(address: string) {
    const [{ ID }] = await mailsTo(address)
    return askMailCatcher<{ Subject: string; Text: string; HTML: string }>(`/message/${ID}`)
}

export const newestCode = async (address: string) =>
    (await newestMail(address)).Text.match(/\b\d{8}\b/)![0]

type Options = { headers?: HeadersInit; origin?: string }

export function browser() {
    const cookies = new Map<string, string>()

    const send = async (path: string, init: RequestInit, { headers, origin = site }: Options) => {
        const cookie = [...cookies].map((pair) => pair.join('=')).join('; ')
        const response = await handler.fetch(
            new Request(origin + path, { ...init, headers: { ...sameOrigin, cookie, ...headers } }),
        )
        for (const line of response.headers.getSetCookie()) {
            const [, name, value] = line.match(/^([^=]+)=([^;]*)/)!
            if (/max-age=0/i.test(line)) cookies.delete(name)
            else cookies.set(name, value)
        }
        return response
    }

    return {
        cookies,
        get: (path: string, options: Options = {}) => send(path, {}, options),
        post: (path: string, body?: object, options: Options = {}) =>
            send(path, { method: 'POST', body: JSON.stringify(body) }, options),
    }
}

export type Browser = ReturnType<typeof browser>

export async function requestCode(client: Browser, email: string) {
    const response = await client.post(signInCodePath, { email })
    expect(response.status, 'Start the local database with "npm run db:start"').toBe(204)
    return newestCode(email)
}

export async function signedInBrowser(email = newAddress()) {
    const client = browser()
    const code = await requestCode(client, email)
    const response = await client.post(signInPath, { email, code })
    expect(response.status).toBe(200)
    return { client, email, code, response }
}

export async function removeClients() {
    await query(`delete from auth.users where email like 'client-${testRun}-%' returning id`)
    await fetch(mailCatcher + searchFor(`client-${testRun}`), { method: 'DELETE' })
}
