import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Language } from '../i18n/languages.ts'
import Header from './Header.tsx'

type TextSection = { heading: string; content: ReactNode }

type SectionsProps = { sections: TextSection[]; lang?: Language }

const sectionId = (index: number) => `paragraf-${index + 1}`

function Contents({ sections, lang }: SectionsProps) {
    const { t } = useTranslation()

    return (
        <nav aria-label={t('contents')} className="mt-10">
            <ul lang={lang} className="grid gap-1 border-l border-brown pl-5">
                {sections.map(({ heading }, index) => (
                    <li key={heading}>
                        <a
                            href={`#${sectionId(index)}`}
                            className="inline-block py-1 underline-offset-4 hover:underline"
                        >
                            {heading}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

function SectionText({ id, heading, content }: TextSection & { id: string }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="mt-section scroll-mt-28">
            <h2 id={`${id}-heading`} className="text-2xl font-medium text-balance">
                {heading}
            </h2>
            <div className="mt-6 grid gap-4">{content}</div>
        </section>
    )
}

type Props = SectionsProps & { title: string; subtitle?: string }

export default function TextPage({ title, subtitle, sections, lang }: Props) {
    return (
        <>
            <Header />
            <main className="px-gutter pt-32 pb-section leading-relaxed">
                <div className="page-width">
                    <article className="max-w-[60ch] wrap-anywhere text-pretty">
                        <h1 lang={lang} className="text-balance">
                            <span className="block text-heading font-medium">{title}</span>
                            {subtitle && (
                                <>
                                    {' '}
                                    <span className="mt-4 block text-xl">{subtitle}</span>
                                </>
                            )}
                        </h1>
                        <Contents sections={sections} lang={lang} />
                        <div lang={lang}>
                            {sections.map((section, index) => (
                                <SectionText
                                    key={section.heading}
                                    id={sectionId(index)}
                                    {...section}
                                />
                            ))}
                        </div>
                    </article>
                </div>
            </main>
        </>
    )
}
