import { expect } from 'vitest'
import { visitPhotosPath } from '../data/links.ts'
import type { PhotoLink, PhotoLinksAnswer } from '../lib/photoRules.ts'
import { createSupabaseClient } from '../lib/supabase.server.ts'
import { query } from './localDatabase.ts'
import type { Browser } from './serverBrowser.ts'

export const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])

export async function askForLinks(client: Browser, count: unknown) {
    const response = await client.post(visitPhotosPath, { count })
    const answer: PhotoLinksAnswer = await response.json()
    return { status: response.status, ...answer }
}

export const upload = ({ uploadUrl }: PhotoLink, body = jpeg, type = 'image/jpeg') =>
    fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body })

export async function uploadPhotos(client: Browser, count: number) {
    const { links } = await askForLinks(client, count)
    const answers = await Promise.all(links!.map((link) => upload(link)))
    expect(answers.every(({ ok }) => ok)).toBe(true)
    return links!.map(({ id }) => id)
}

const quoted = (texts: string[]) => texts.map((text) => `'${text}'`).join()

export const storedFiles = (ids: string[]) =>
    query(`
        select name from storage.objects
        where bucket_id = 'visit-photos' and name in (${quoted(ids)})`)

export async function removePhotos(emails: string[]) {
    const removed = await query<{ id: string }>(`
        delete from visit_photos
        where account_id in (select id from auth.users where email in (${quoted(emails)}))
        returning id`)
    if (removed.length === 0) return
    await createSupabaseClient()
        .storage.from('visit-photos')
        .remove(removed.map(({ id }) => id))
}
