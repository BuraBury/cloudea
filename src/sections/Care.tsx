import { useTranslation } from 'react-i18next'
import PearlBackground from '../components/PearlBackground.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import SlidingArrow from '../components/SlidingArrow.tsx'
import { carePath } from '../data/links.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'

export default function Care() {
    const { t } = useTranslation()
    const href = useLocalizedPath(carePath)

    return (
        <Section id="nail-care" className="relative isolate text-dark-brown">
            <PearlBackground />
            <a
                href={href}
                className="group flex h-24.25 items-center px-gutter -outline-offset-4 md:h-29.25"
            >
                <div className="page-width flex items-center justify-between gap-6">
                    <SectionHeading className="max-md:text-2xl md:text-3xl">
                        <span lang="en">{t('care.heading')}</span>
                    </SectionHeading>
                    <SlidingArrow className="shrink-0" />
                </div>
            </a>
        </Section>
    )
}
