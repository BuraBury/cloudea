import { useTranslation } from 'react-i18next'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'

export default function NotFoundPage() {
    const { t } = useTranslation()
    const homePath = useLocalizedPath('/')

    return (
        <main className="grid min-h-svh place-content-center gap-6 p-gutter text-center">
            <h1 className="text-heading font-medium">{t('notFound.title')}</h1>
            <a href={homePath} className="text-link">
                {t('notFound.back')}
            </a>
        </main>
    )
}
