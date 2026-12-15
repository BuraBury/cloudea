import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/{-$language}')({
    params: {
        parse: ({ language }) =>
            language === undefined || language === 'de' ? { language } : false,
    },
})
