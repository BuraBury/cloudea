import { visitRequestPath } from '../data/links.ts'
import { postJson } from './postJson.ts'
import type { VisitAnswer, VisitRequest } from './visitRules.ts'

// crypto.randomUUID is missing on phones that open the development server over http.
export const createRequestKey = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, '0'),
    ).join('')

export const sendVisitRequest = (request: VisitRequest): Promise<VisitAnswer> =>
    postJson<VisitAnswer>(visitRequestPath, request)
