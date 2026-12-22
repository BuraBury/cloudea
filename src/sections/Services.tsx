import { useTranslation } from 'react-i18next'
import LengthGuide from '../components/LengthGuide.tsx'
import PrivacyLink from '../components/PrivacyLink.tsx'
import Price from '../components/Price.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { policyPath } from '../data/links.ts'
import { serviceCategories } from '../data/services.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import { isPrivacyLinkShown } from '../lib/privacyLink.ts'

type Category = (typeof serviceCategories)[number]

const notes = serviceCategories.flatMap((category) => category.notes)

function CategoryPrices({ category }: { category: Category }) {
    const { t } = useTranslation()
    const hasLengths = category.items.some(({ price }) => price.kind === 'perLength')

    return (
        <div className="mb-section break-inside-avoid last:mb-0">
            <h3 className="spaced text-center">{t(`services.category.${category.id}`)}</h3>
            <ul className="mt-5 grid gap-2.5">
                {category.items.map((item) => (
                    <li
                        key={item.id}
                        className="flex items-center justify-between gap-x-2 rounded-3xl border border-grey px-4 py-3 leading-snug max-xs:flex-wrap md:gap-x-4 md:px-5"
                    >
                        <span className="min-w-0 wrap-break-word">
                            {t(`services.item.${item.id}`)}
                        </span>
                        <span className="ml-auto shrink-0 text-right font-medium whitespace-nowrap">
                            <Price price={item.price} />
                        </span>
                    </li>
                ))}
            </ul>
            {hasLengths && (
                <div className="mt-2 flex justify-end px-4 md:px-5">
                    <LengthGuide />
                </div>
            )}
        </div>
    )
}

function PolicyLink() {
    const { t } = useTranslation()
    const href = useLocalizedPath(policyPath)

    return (
        <a href={href} className="text-link">
            {t('policy.link')}
        </a>
    )
}

function DocumentLinks() {
    return (
        <>
            <PolicyLink />
            {isPrivacyLinkShown() && (
                <>
                    {' · '}
                    <PrivacyLink className="text-link" />
                </>
            )}
        </>
    )
}

function Notes() {
    const { t } = useTranslation()

    return (
        <ul className="mt-section grid gap-6 leading-relaxed text-brown/80 md:grid-cols-2 md:gap-16">
            {notes.map((note) => (
                <li key={note} className="mx-5 border-l border-brown pl-5 md:max-w-sm">
                    {t(`services.note.${note}`)} {note === notes.at(-1) && <DocumentLinks />}
                </li>
            ))}
        </ul>
    )
}

export default function Services() {
    const { t } = useTranslation()

    return (
        <Section id="uslugi" className="px-gutter py-section">
            <div className="page-width">
                <SectionHeading className="text-center">{t('services.heading')}</SectionHeading>
                <div className="mt-section gap-16 md:columns-2">
                    {serviceCategories.map((category) => (
                        <CategoryPrices key={category.id} category={category} />
                    ))}
                </div>
                <Notes />
            </div>
        </Section>
    )
}
