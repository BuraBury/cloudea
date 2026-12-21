import { createCsrfMiddleware, createStart } from '@tanstack/react-start'

const readingMethods = ['GET', 'HEAD', 'OPTIONS']

export const startInstance = createStart(() => ({
    requestMiddleware: [
        createCsrfMiddleware({ filter: ({ request }) => !readingMethods.includes(request.method) }),
    ],
}))
