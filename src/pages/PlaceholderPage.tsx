import { useTranslation } from 'react-i18next'
import type { routes } from '../routes.ts'

type Props = { page: (typeof routes)[number]['page'] }

export default function PlaceholderPage({ page }: Props) {
  const { t } = useTranslation()

  return <h1 className="text-4xl">{t(`nav.${page}`)}</h1>
}
