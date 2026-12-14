import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="grid min-h-svh place-content-center gap-6 p-gutter text-center">
      <h1 className="text-heading font-medium">{t('notFound.title')}</h1>
      <Link to="/" className="text-link">
        {t('notFound.back')}
      </Link>
    </main>
  )
}
