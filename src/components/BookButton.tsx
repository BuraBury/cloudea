import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

const styles = {
  wide: 'flex h-14 w-full items-center justify-center rounded-full bg-brown text-cream',
  round:
    'grid size-32 place-items-center rounded-full bg-brown p-4 text-center text-cream transition-transform hover:scale-105',
}

type Props = { shape?: keyof typeof styles; className?: string }

export default function BookButton({ shape = 'wide', className = '' }: Props) {
  const { t } = useTranslation()

  return (
    <Link
      to="/rezerwacja"
      state={{ fromPage: true }}
      className={`text-sm tracking-widest uppercase ${styles[shape]} ${className}`}
    >
      {t('book')}
    </Link>
  )
}
