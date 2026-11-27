import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'

const styles = {
  large:
    'grid size-40 place-items-center rounded-full p-4 text-center text-base transition-transform hover:scale-105',
  wide: 'flex h-12 w-full items-center justify-center rounded-full text-sm',
  round:
    'grid size-24 place-items-center rounded-full p-2 text-center text-xs transition-transform hover:scale-105',
}

type Props = { shape?: keyof typeof styles; className?: string }

export default function BookButton({ shape = 'wide', className = '' }: Props) {
  const { t } = useTranslation()

  return (
    <a
      href={booksyUrl}
      target="_blank"
      rel="noreferrer"
      className={`glass font-medium tracking-widest uppercase ${styles[shape]} ${className}`}
    >
      {t('book')}
    </a>
  )
}
