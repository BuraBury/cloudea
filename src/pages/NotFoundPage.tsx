import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="grid min-h-svh place-content-center gap-6 p-6 text-center">
      <h1 className="font-display text-5xl">{t('notFound.title')}</h1>
      <Link to="/" className="underline">
        {t('notFound.back')}
      </Link>
    </main>
  )
}
