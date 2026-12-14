import { useTranslation } from 'react-i18next'
import { carePath } from '../data/links.ts'
import ArrowIcon from './icons/ArrowIcon.tsx'

export default function CareLink() {
  const { t } = useTranslation()

  return (
    <a
      href={carePath}
      className="glass group flex h-(--care-band) items-center px-gutter text-dark-brown -outline-offset-4"
    >
      <span className="page-width flex items-center justify-between gap-6 text-2xl font-medium text-balance md:text-3xl">
        <span lang="en">{t('care.heading')}</span>
        <span className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
          <ArrowIcon />
        </span>
      </span>
    </a>
  )
}
