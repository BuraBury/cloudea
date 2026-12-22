import { useTranslation } from 'react-i18next'
import LengthGuide from '../components/LengthGuide.tsx'
import PolicyLinks from '../components/PolicyLinks.tsx'
import Price from '../components/Price.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { bookingPath } from '../data/links.ts'
import { serviceCategories } from '../data/services.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import { isBookingLinked } from '../lib/bookingAccess.ts'
import { selectionWith } from '../lib/bookingRules.ts'

type Category = (typeof serviceCategories)[number]
type Service = Category['items'][number]

const notes = serviceCategories.flatMap((category) => category.notes)

const serviceRow =
    'flex items-center justify-between gap-x-2 rounded-3xl border border-grey px-4 py-3 leading-snug max-xs:flex-wrap md:gap-x-4 md:px-5'

function ServiceRow({ category, service }: { category: Category; service: Service }) {
    const { t } = useTranslation()
    const path = useLocalizedPath(bookingPath)
    const selection = Object.entries(selectionWith(category, service))
    const search = new URLSearchParams(selection.map(([key, value]) => [key, String(value)]))

    const content = (
        <>
            <span className="min-w-0 wrap-break-word">{t(`services.item.${service.id}`)}</span>{' '}
            <span className="ml-auto shrink-0 text-right font-medium whitespace-nowrap">
                <Price price={service.price} />
            </span>
        </>
    )

    if (!isBookingLinked()) return <div className={serviceRow}>{content}</div>
    return (
        <a
            href={`${path}?${search}`}
            className={`transition-colors duration-300 hover:border-brown ${serviceRow}`}
        >
            {content}
        </a>
    )
}

function CategoryPrices({ category }: { category: Category }) {
    const { t } = useTranslation()
    const hasLengths = category.items.some(({ price }) => price.kind === 'perLength')

    return (
        <div className="mb-section break-inside-avoid last:mb-0">
            <h3 className="spaced text-center">{t(`services.category.${category.id}`)}</h3>
            <ul className="mt-5 grid gap-2.5">
                {category.items.map((item) => (
                    <li key={item.id}>
                        <ServiceRow category={category} service={item} />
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

function Notes() {
    const { t } = useTranslation()

    return (
        <ul className="mt-section grid gap-6 leading-relaxed text-brown/80 md:grid-cols-2 md:gap-16">
            {notes.map((note) => (
                <li key={note} className="mx-5 border-l border-brown pl-5 md:max-w-sm">
                    {t(`services.note.${note}`)}{' '}
                    {note === notes.at(-1) && <PolicyLinks className="text-link" />}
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
