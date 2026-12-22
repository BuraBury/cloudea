export const mostPhotos = 3

export const photoProblemStatuses = {
    invalidRequest: 400,
    signedOut: 401,
    notOpen: 403,
    tooManyPhotos: 409,
    unavailable: 503,
} as const

export type PhotoProblem = keyof typeof photoProblemStatuses

export type PhotoLink = { id: string; uploadUrl: string }

export type PhotoLinksAnswer = { links?: PhotoLink[]; problem?: PhotoProblem }

export const isPhotoCount = (value: unknown): value is number =>
    Number.isInteger(value) && Number(value) >= 1 && Number(value) <= mostPhotos

export const isPhotoId = (value: unknown): value is string =>
    typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value)

export const arePhotoIds = (value: unknown): value is string[] =>
    Array.isArray(value) &&
    value.length <= mostPhotos &&
    value.every(isPhotoId) &&
    new Set(value).size === value.length
