import { useTranslation } from 'react-i18next'
import ArrowIcon from '../components/icons/ArrowIcon.tsx'
import PearlBackground from '../components/PearlBackground.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { carePath } from '../data/links.ts'

export default function Care() {
  const { t } = useTranslation()

  return (
    <Section id="nail-care" className="relative isolate text-dark-brown">
      <PearlBackground />
      <a
        href={carePath}
        className="group flex h-24.25 items-center px-gutter -outline-offset-4 md:h-29.25"
      >
        <div className="page-width flex items-center justify-between gap-6">
          <SectionHeading className="max-md:text-2xl md:text-3xl">
            <span lang="en">{t('care.heading')}</span>
          </SectionHeading>
          <span className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
            <ArrowIcon />
          </span>
        </div>
      </a>
    </Section>
  )
}
